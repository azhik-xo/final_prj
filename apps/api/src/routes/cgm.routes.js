const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const GlucoseReading = require('../models/glucoseReading.model');
const aiService = require('../services/ai.service');
const simulatorService = require('../services/simulator.service');
const { getPersona, getAllPersonas } = require('../simulator/personas');

// In-memory buffer for offline/test mode when MongoDB connection is not active
const inMemoryReadings = [];

function resolvePersonaSafe(personaId) {
  try {
    return getPersona(personaId || simulatorService.getStatus()?.personaId || 'VP-03');
  } catch {
    return getPersona('VP-03');
  }
}

function resolveQueryScope({ personaId, userId, deviceId }) {
  const all = getAllPersonas();
  if (personaId) {
    const persona = resolvePersonaSafe(personaId);
    return { persona, explicitDeviceOnly: false };
  }

  if (deviceId || userId) {
    const matched = all.find(
      (p) => (deviceId && p.deviceId === deviceId) || (userId && p.userId === userId)
    );
    if (matched) {
      return { persona: matched, explicitDeviceOnly: false };
    }
    return { persona: null, explicitDeviceOnly: true };
  }

  const activeId = simulatorService.getStatus()?.personaId || 'VP-03';
  return { persona: resolvePersonaSafe(activeId), explicitDeviceOnly: false };
}

function readingMatchesScope(reading, { persona, deviceId, userId }) {
  if (!reading) return false;
  if (deviceId && reading.deviceId !== deviceId) return false;
  if (userId && reading.userId !== userId) return false;
  if (persona) {
    return (
      reading.personaId === persona.id ||
      reading.persona === persona.id ||
      reading.userId === persona.userId ||
      reading.deviceId === persona.deviceId
    );
  }
  return true;
}

function mergeChronologicalReadings(primary = [], secondary = [], cutoffMs = null, limit = 50) {
  const seen = new Set();
  const merged = [];

  for (const item of [...primary, ...secondary]) {
    if (!item) continue;
    const tsMs = new Date(item.timestamp).getTime();
    if (cutoffMs && tsMs < cutoffMs) continue;
    const dedupeKey = `${item.deviceId || ''}_${item.userId || ''}_${tsMs}_${item.glucose}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);
    merged.push(item);
  }

  merged.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  return merged.slice(-limit);
}

function classifyTrend(rateOfChange) {
  if (rateOfChange >= 2.0) return { trend: 'rising_rapidly', trendArrow: '↑↑' };
  if (rateOfChange >= 0.8) return { trend: 'rising', trendArrow: '↗' };
  if (rateOfChange <= -2.0) return { trend: 'falling_rapidly', trendArrow: '↓↓' };
  if (rateOfChange <= -0.8) return { trend: 'falling', trendArrow: '↘' };
  return { trend: 'stable', trendArrow: '→' };
}

/**
 * Generates deterministic, physiologically bounded historical CGM readings
 * spanning `[startMs, endMs]` for backfill when live buffers have fewer points.
 */
function synthesizeBackfillReadings({ persona, count, startMs, endMs, deviceId, userId }) {
  if (count <= 0) return [];
  const spanMs = Math.max(60 * 1000, endMs - startMs);
  const stepMs = spanMs / Math.max(1, count);
  const personaSeed = persona.id
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const synthetic = [];
  let prevGlucose = persona.baseline;

  for (let i = 0; i < count; i += 1) {
    const tsMs = Math.round(startMs + i * stepMs);
    const tsDate = new Date(tsMs);
    const hourOfDay = tsDate.getUTCHours() + tsDate.getUTCMinutes() / 60;

    // Deterministic circadian + post-meal oscillation tailored to persona volatility
    const circadian = persona.circadianAmplitude * Math.sin(((hourOfDay - 6) / 24) * 2 * Math.PI);
    const mealHarmonic =
      persona.volatility * 6.5 * Math.sin((i * 0.45) + (personaSeed % 7)) +
      persona.volatility * 3.0 * Math.cos((i * 0.21) + (personaSeed % 5));

    const rawGlucose = persona.baseline + circadian + mealHarmonic;
    const glucose = Math.round(Math.min(400, Math.max(40, rawGlucose)) * 10) / 10;
    const dtMinutes = Math.max(1, stepMs / 60000);
    const rateOfChange =
      i === 0 ? 0 : Math.round(((glucose - prevGlucose) / dtMinutes) * 100) / 100;
    const { trend, trendArrow } = classifyTrend(rateOfChange);
    prevGlucose = glucose;

    synthetic.push({
      _id: `backfill_${persona.id}_${i}_${tsMs}`,
      personaId: persona.id,
      patientName: persona.patientName,
      deviceId: deviceId || persona.deviceId,
      userId: userId || persona.userId,
      persona: persona.name,
      glucose,
      unit: 'mg/dL',
      trend,
      trendArrow,
      rateOfChange,
      timestamp: tsDate.toISOString(),
      activeEvent: null,
      batteryLevel: 96,
      source: 'simulation',
      backfilled: true
    });
  }

  return synthetic;
}

/**
 * @route GET /api/v1/cgm/history
 * @desc Get historical glucose readings for a device/patient with optional
 *       multi-horizon filtering (`hours`) and deterministic `backfill`.
 * @query deviceId?: string, userId?: string, limit?: number, hours?: number, personaId?: string, backfill?: boolean
 */
router.get('/history', async (req, res) => {
  try {
    const { deviceId, userId, limit, hours, personaId, backfill } = req.query;
    const hasHours = hours !== undefined && hours !== '';
    const parsedHours = hasHours ? Math.min(24, Math.max(1, parseInt(hours, 10) || 1)) : null;
    const defaultLimit = parsedHours ? Math.min(500, Math.max(50, parsedHours * 12)) : 50;
    const parsedLimit = Math.min(500, Math.max(1, parseInt(limit, 10) || defaultLimit));
    const cutoffMs = parsedHours ? Date.now() - parsedHours * 3600 * 1000 : null;

    const scope = resolveQueryScope({ personaId, userId, deviceId });
    const targetPersona = scope.persona;

    let chronological = [];

    if (mongoose.connection.readyState === 1) {
      const andClauses = [];
      if (deviceId) andClauses.push({ deviceId });
      if (userId) andClauses.push({ userId });
      if (targetPersona) {
        andClauses.push({
          $or: [
            { personaId: targetPersona.id },
            { userId: targetPersona.userId },
            { deviceId: targetPersona.deviceId }
          ]
        });
      }
      if (cutoffMs) andClauses.push({ timestamp: { $gte: new Date(cutoffMs) } });

      const query = andClauses.length > 0 ? { $and: andClauses } : {};
      const readings = await GlucoseReading.find(query)
        .sort({ timestamp: -1 })
        .limit(parsedLimit)
        .lean();

      chronological = readings.reverse();
    } else {
      const filtered = inMemoryReadings.filter((r) =>
        readingMatchesScope(r, { persona: targetPersona, deviceId, userId })
      );
      const filteredByTime = cutoffMs
        ? filtered.filter((r) => new Date(r.timestamp).getTime() >= cutoffMs)
        : filtered;
      chronological = filteredByTime.slice(-parsedLimit);
    }

    if (targetPersona && (!deviceId || deviceId === targetPersona.deviceId)) {
      const liveBuffered = simulatorService
        .getRecentReadingsForPersona(targetPersona.id)
        .filter((r) => readingMatchesScope(r, { persona: targetPersona, deviceId, userId }));
      chronological = mergeChronologicalReadings(
        chronological,
        liveBuffered,
        cutoffMs,
        parsedLimit
      );
    }

    const shouldBackfill = backfill === 'true' || backfill === true;
    let didBackfill = false;

    if (shouldBackfill && parsedHours) {
      const targetPoints = Math.min(parsedLimit, Math.max(24, parsedHours * 12));
      if (chronological.length < targetPoints) {
        const persona = targetPersona || resolvePersonaSafe(personaId);
        const needed = targetPoints - chronological.length;
        const earliestExistingMs =
          chronological.length > 0
            ? new Date(chronological[0].timestamp).getTime()
            : Date.now();
        const endMs = Math.max(cutoffMs + 60 * 1000, earliestExistingMs - 60 * 1000);
        const synthetic = synthesizeBackfillReadings({
          persona,
          count: needed,
          startMs: cutoffMs,
          endMs,
          deviceId: deviceId || persona.deviceId,
          userId: userId || persona.userId
        });
        chronological = [...synthetic, ...chronological].slice(-parsedLimit);
        didBackfill = synthetic.length > 0;
      }
    }

    res.status(200).json({
      success: true,
      status: 'ok',
      count: chronological.length,
      personaId: targetPersona ? targetPersona.id : null,
      horizonHours: parsedHours,
      backfilled: didBackfill,
      data: chronological,
      source: 'simulation'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'error',
      message: error.message
    });
  }
});

/**
 * @route GET /api/v1/cgm/prediction
 * @desc Fetch short-term AI forecast (+15, +30, +45m) and early breach warning
 * @query deviceId?: string, userId?: string, personaId?: string
 */
router.get('/prediction', async (req, res) => {
  try {
    const { deviceId, userId, personaId } = req.query;
    const scope = resolveQueryScope({ personaId, userId, deviceId });
    const targetPersona = scope.persona;

    let readings = [];
    if (mongoose.connection.readyState === 1) {
      const andClauses = [];
      if (deviceId) andClauses.push({ deviceId });
      if (userId) andClauses.push({ userId });
      if (targetPersona) {
        andClauses.push({
          $or: [
            { personaId: targetPersona.id },
            { userId: targetPersona.userId },
            { deviceId: targetPersona.deviceId }
          ]
        });
      }

      const query = andClauses.length > 0 ? { $and: andClauses } : {};
      const results = await GlucoseReading.find(query)
        .sort({ timestamp: -1 })
        .limit(12)
        .lean();
      readings = results.reverse();
    } else {
      const filtered = inMemoryReadings.filter((r) =>
        readingMatchesScope(r, { persona: targetPersona, deviceId, userId })
      );
      readings = filtered.slice(-12);
    }

    if (targetPersona && (!deviceId || deviceId === targetPersona.deviceId)) {
      const liveBuffered = simulatorService
        .getRecentReadingsForPersona(targetPersona.id)
        .filter((r) => readingMatchesScope(r, { persona: targetPersona, deviceId, userId }));
      readings = mergeChronologicalReadings(readings, liveBuffered, null, 12);
    }

    if (readings.length === 0 && targetPersona) {
      const nowMs = Date.now();
      readings = synthesizeBackfillReadings({
        persona: targetPersona,
        count: 6,
        startMs: nowMs - 30 * 60 * 1000,
        endMs: nowMs,
        deviceId: targetPersona.deviceId,
        userId: targetPersona.userId
      });
    }

    const effectivePersonaId = targetPersona ? targetPersona.id : (personaId || 'VP-03');
    const prediction = await aiService.getPrediction(readings, [15, 30, 45], effectivePersonaId);

    res.status(200).json({
      success: true,
      status: 'ok',
      data: {
        ...prediction,
        personaId: effectivePersonaId,
        userId: targetPersona ? targetPersona.userId : (userId || null),
        deviceId: targetPersona ? targetPersona.deviceId : (deviceId || null)
      },
      source: 'simulation'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      status: 'error',
      message: error.message
    });
  }
});

/**
 * @route POST /api/v1/cgm/readings
 * @desc Direct ingestion endpoint for telemetry readings
 */
router.post('/readings', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload || payload.glucose === undefined || !payload.deviceId) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Invalid reading payload: "glucose" and "deviceId" are required'
      });
    }

    const matchedPersona = getAllPersonas().find(
      (p) =>
        (payload.personaId && p.id === payload.personaId) ||
        (payload.deviceId && p.deviceId === payload.deviceId) ||
        (payload.userId && p.userId === payload.userId)
    );

    // Enforce mandatory simulation source tag
    const readingData = {
      ...payload,
      personaId: payload.personaId || (matchedPersona ? matchedPersona.id : undefined),
      patientName: payload.patientName || (matchedPersona ? matchedPersona.patientName : undefined),
      source: 'simulation',
      timestamp: payload.timestamp ? new Date(payload.timestamp) : new Date()
    };

    let saved;
    if (mongoose.connection.readyState === 1) {
      saved = await GlucoseReading.create(readingData);
    } else {
      // Offline / Test mock document
      const doc = new GlucoseReading(readingData);
      const validationError = doc.validateSync();
      if (validationError) {
        return res.status(400).json({
          success: false,
          status: 'error',
          message: validationError.message
        });
      }
      saved = {
        _id: 'mem_' + Date.now(),
        ...readingData
      };
      inMemoryReadings.push(saved);
      if (inMemoryReadings.length > 500) {
        inMemoryReadings.shift();
      }
    }

    if (matchedPersona) {
      simulatorService.recordReading(saved);
    }

    res.status(201).json({
      success: true,
      status: 'ok',
      message: 'Reading ingested successfully',
      data: saved,
      source: 'simulation'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;
