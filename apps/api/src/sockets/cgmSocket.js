const { Server } = require('socket.io');
const mongoose = require('mongoose');
const aiService = require('../services/ai.service');
const { alertEngine } = require('../modules/alerts/alertEngine');
const { getAllPersonas } = require('../simulator/personas');

let ioInstance = null;
const rollingReadingsByPersona = new Map();

function resolveReadingPersonaId(reading) {
  if (!reading) return 'VP-03';
  if (reading.personaId) return String(reading.personaId).toUpperCase();
  const match = getAllPersonas().find(
    (p) =>
      p.deviceId === reading.deviceId ||
      p.userId === reading.userId ||
      p.id === reading.persona ||
      p.name === reading.persona
  );
  return match ? match.id : 'VP-01';
}

function broadcastReading(reading) {
  if (ioInstance) {
    ioInstance.emit('cgm:reading', reading);
  }
}

function broadcastStatus(status) {
  if (ioInstance) {
    ioInstance.emit('cgm:status', status);
  }
}

function broadcastEvent(eventData) {
  if (ioInstance) {
    ioInstance.emit('cgm:event', eventData);
  }
}

function broadcastPrediction(prediction) {
  if (ioInstance) {
    ioInstance.emit('cgm:prediction', prediction);
  }
}

function broadcastAlert(alert) {
  if (ioInstance) {
    ioInstance.emit('cgm:alert', alert);
  }
}

function broadcastAlertAcknowledged(alert) {
  if (ioInstance) {
    ioInstance.emit('cgm:alert_acknowledged', alert);
  }
}

function broadcastSosStatus(sosData) {
  if (ioInstance) {
    ioInstance.emit('cgm:sos_status', sosData);
  }
}

/**
 * Initializes Socket.IO on the HTTP server.
 *
 * @param {import('node:http').Server} httpServer - Node.js HTTP server instance
 * @param {string} [corsOrigin] - Allowed CORS origin
 * @returns {Server} Socket.IO server instance
 */
function initSocket(httpServer, corsOrigin) {
  const io = new Server(httpServer, {
    cors: {
      origin: [corsOrigin || '*', 'http://localhost:3000', 'http://127.0.0.1:3000'],
      methods: ['GET', 'POST'],
      credentials: true
    },
    transports: ['websocket', 'polling']
  });

  ioInstance = io;

  // Client connection lifecycle
  io.on('connection', (socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // Lazy load simulator service to prevent circular dependencies
    const simulatorService = require('../services/simulator.service');

    // Send current status & latest reading immediately to new client (scoped to active patient)
    const currentStatus = simulatorService.getStatus();
    const activePersonaId = currentStatus.personaId || 'VP-03';
    socket.emit('cgm:status', currentStatus);
    const latest = simulatorService.getLatestReading(activePersonaId);
    if (latest) {
      socket.emit('cgm:reading', latest);
    }

    // Send latest AI prediction for the active patient if available
    const activeBuffer = rollingReadingsByPersona.get(activePersonaId) || [];
    if (activeBuffer.length > 0) {
      aiService.getPrediction(activeBuffer, [15, 30, 45], activePersonaId)
        .then((pred) =>
          socket.emit('cgm:prediction', {
            ...pred,
            personaId: activePersonaId,
            userId: currentStatus.userId,
            deviceId: currentStatus.deviceId
          })
        )
        .catch(() => {});
    }

    // Support bidirectional controls over WebSocket
    socket.on('simulator:select_patient', (data) => {
      try {
        const { personaId } = data || {};
        simulatorService.selectPatient(personaId);
      } catch (err) {
        socket.emit('simulator:error', { message: err.message });
      }
    });

    socket.on('simulator:start', (data) => {
      try {
        const { personaId, intervalMs } = data || {};
        simulatorService.start(personaId, { intervalMs });
      } catch (err) {
        socket.emit('simulator:error', { message: err.message });
      }
    });

    socket.on('simulator:pause', () => {
      simulatorService.pause();
    });

    socket.on('simulator:resume', () => {
      simulatorService.resume();
    });

    socket.on('simulator:stop', () => {
      simulatorService.stop();
    });

    socket.on('simulator:inject', (data) => {
      try {
        const { eventType, params } = data || {};
        simulatorService.injectEvent(eventType, params);
      } catch (err) {
        socket.emit('simulator:error', { message: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
    });
  });

  return io;
}

/**
 * Returns active Socket.IO server instance.
 * @returns {Server|null}
 */
function getIO() {
  return ioInstance;
}

module.exports = {
  initSocket,
  initCgmSocket: initSocket,
  getIO,
  broadcastReading: (reading) => {
    const personaId = resolveReadingPersonaId(reading);
    const enrichedReading = {
      ...reading,
      personaId,
      source: reading.source || 'simulation'
    };

    broadcastReading(enrichedReading);

    const personaBuffer = rollingReadingsByPersona.get(personaId) || [];
    personaBuffer.push(enrichedReading);
    if (personaBuffer.length > 30) personaBuffer.shift();
    rollingReadingsByPersona.set(personaId, personaBuffer);

    // Clinical Alert Rules Evaluation (Module M7)
    try {
      const alert = alertEngine.evaluateReading(enrichedReading);
      if (alert) {
        broadcastAlert(alert);
        if (mongoose.connection.readyState === 1) {
          const Alert = require('../models/alert.model');
          Alert.create(alert).catch((dbErr) => {
            console.warn('[Socket] Failed to persist alert to MongoDB:', dbErr.message);
          });
        }
      }
    } catch (alertErr) {
      console.warn('[Socket] Alert evaluation error:', alertErr.message);
    }

    // Generate and broadcast patient-scoped AI predictions
    aiService.getPrediction(personaBuffer, [15, 30, 45], personaId)
      .then((pred) => {
        broadcastPrediction({
          ...pred,
          personaId,
          userId: enrichedReading.userId,
          deviceId: enrichedReading.deviceId
        });
      })
      .catch((err) => {
        console.warn('[Socket] Prediction error:', err.message);
      });
  },
  broadcastStatus,
  broadcastEvent,
  broadcastPrediction,
  broadcastAlert,
  broadcastAlertAcknowledged,
  broadcastSosStatus
};
