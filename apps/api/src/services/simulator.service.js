/**
 * GlucoGuard Simulator Bridge Service (Module M2)
 *
 * Bridges the in-memory Virtual CGM Simulator Engine with:
 * 1. MongoDB Atlas persistence via GlucoseReading Mongoose model
 * 2. Real-time WebSocket broadcasting via Socket.IO Gateway
 *
 * @module services/simulator.service
 */

const mongoose = require('mongoose');
const { SimulatorEngine } = require('../simulator/simulatorEngine');
const { getAllPersonas, getPersona, DEFAULT_PERSONA_ID } = require('../simulator/personas');
const GlucoseReading = require('../models/glucoseReading.model');
const { broadcastReading, broadcastStatus, broadcastEvent } = require('../sockets/cgmSocket');

class SimulatorService {
  constructor() {
    this.engine = new SimulatorEngine();
    this.selectedPersonaId = 'VP-03';
    this.latestReadingsByPersona = new Map();
    this.recentReadingsByPersona = new Map();

    // Wire readings to real-time WebSockets & MongoDB persistence
    this.engine.on('reading', async (reading) => {
      this.recordReading(reading);

      // 1. Broadcast over WebSockets immediately
      try {
        broadcastReading(reading);
      } catch (err) {
        console.error('[Simulator Service] WebSocket broadcast error:', err.message);
      }

      // 2. Persist to MongoDB if connected
      try {
        if (mongoose.connection.readyState === 1) {
          await GlucoseReading.create(reading);
        }
      } catch (err) {
        console.error('[Simulator Service] Database persistence error:', err.message);
      }
    });

    // Wire status changes
    this.engine.on('statusChange', () => {
      try {
        broadcastStatus(this.getStatus());
      } catch (err) {
        console.error('[Simulator Service] Status broadcast error:', err.message);
      }
    });

    // Wire event injections
    this.engine.on('eventInjected', (eventData) => {
      try {
        broadcastEvent(eventData);
      } catch (err) {
        console.error('[Simulator Service] Event broadcast error:', err.message);
      }
    });
  }

  _resolvePersonaIdFromReading(reading) {
    if (!reading) return this.selectedPersonaId;
    if (reading.personaId) return reading.personaId.toUpperCase();
    const match = getAllPersonas().find(
      (p) =>
        p.deviceId === reading.deviceId ||
        p.userId === reading.userId ||
        p.name === reading.persona ||
        p.id === reading.persona
    );
    return match ? match.id : null;
  }

  recordReading(reading) {
    const pid = this._resolvePersonaIdFromReading(reading);
    if (!pid) return;

    const enriched = {
      ...reading,
      personaId: reading.personaId || pid,
      source: reading.source || 'simulation'
    };

    this.latestReadingsByPersona.set(pid, enriched);
    const list = this.recentReadingsByPersona.get(pid) || [];
    list.push(enriched);
    if (list.length > 120) {
      list.splice(0, list.length - 120);
    }
    this.recentReadingsByPersona.set(pid, list);
  }

  getEngine() {
    return this.engine;
  }

  getPersonas() {
    return getAllPersonas();
  }

  getPersonaById(personaId) {
    return getPersona(personaId);
  }

  getStatus() {
    const engineStatus = this.engine.getStatus();
    const activeId = this.engine.isRunning
      ? engineStatus.personaId || this.selectedPersonaId || 'VP-03'
      : this.selectedPersonaId || engineStatus.personaId || 'VP-03';
    let selectedPatient;
    try {
      selectedPatient = getPersona(activeId);
    } catch {
      selectedPatient = getPersona('VP-03');
    }

    return {
      ...engineStatus,
      personaId: selectedPatient.id,
      personaName: selectedPatient.name,
      patientName: selectedPatient.patientName,
      condition: selectedPatient.condition || selectedPatient.name,
      age: selectedPatient.age,
      userId: selectedPatient.userId,
      deviceId: selectedPatient.deviceId,
      selectedPatient,
      latestReading: this.getLatestReading(selectedPatient.id)
    };
  }

  getLatestReading(personaId = null) {
    const targetId = personaId || this.selectedPersonaId || 'VP-03';
    if (this.latestReadingsByPersona.has(targetId)) {
      return { ...this.latestReadingsByPersona.get(targetId) };
    }
    const engineLatest = this.engine.getLatestReading();
    if (engineLatest && this._resolvePersonaIdFromReading(engineLatest) === targetId) {
      return engineLatest;
    }
    return null;
  }

  getRecentReadingsForPersona(personaId = 'VP-03') {
    const list = this.recentReadingsByPersona.get(personaId) || [];
    return list.map((r) => ({ ...r }));
  }

  getAllLatestReadings() {
    const snapshot = new Map();
    for (const [k, v] of this.latestReadingsByPersona.entries()) {
      snapshot.set(k, { ...v });
    }
    return snapshot;
  }

  selectPatient(personaId) {
    const persona = getPersona(personaId);
    this.selectedPersonaId = persona.id;

    if (this.engine.isRunning) {
      const wasPaused = this.engine.isPaused;
      const intervalMs = this.engine.intervalMs;
      const simulatedMinutesPerTick = this.engine.simulatedMinutesPerTick;
      const cached = this.latestReadingsByPersona.get(persona.id);

      this.engine.start(persona.id, {
        intervalMs,
        simulatedMinutesPerTick,
        initialGlucose: cached ? cached.glucose : undefined
      });

      if (wasPaused) {
        this.engine.pause();
      }
    } else {
      this.engine.persona = persona;
      try {
        broadcastStatus(this.getStatus());
      } catch (err) {
        console.error('[Simulator Service] Status broadcast error:', err.message);
      }
    }

    return {
      status: this.getStatus(),
      selectedPatient: persona
    };
  }

  start(personaId = DEFAULT_PERSONA_ID, options = {}) {
    const persona = getPersona(personaId);
    this.selectedPersonaId = persona.id;
    const firstReading = this.engine.start(persona.id, options);
    return {
      status: this.getStatus(),
      firstReading
    };
  }

  startSimulator(personaId = DEFAULT_PERSONA_ID, intervalMs = 2000, extraOptions = {}) {
    return this.start(personaId, { intervalMs, ...extraOptions });
  }

  pause() {
    this.engine.pause();
    return this.getStatus();
  }

  pauseSimulator() {
    return this.pause();
  }

  resume() {
    this.engine.resume();
    return this.getStatus();
  }

  resumeSimulator() {
    return this.resume();
  }

  stop() {
    this.engine.stop();
    return this.getStatus();
  }

  stopSimulator() {
    return this.stop();
  }

  injectEvent(eventType, params = {}) {
    return this.engine.injectEvent(eventType, params);
  }

  setSpeed(intervalMs) {
    this.engine.setSpeed(intervalMs);
    return this.getStatus();
  }
}

// Export singleton instance
const simulatorService = new SimulatorService();

module.exports = simulatorService;
