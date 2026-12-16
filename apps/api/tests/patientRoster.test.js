/**
 * GlucoGuard Unified 6-Patient Simulation & Roster Isolation Tests (TASK-PATIENT-ROSTER)
 *
 * Verifies:
 * - Enriched 6-patient metadata on GET /api/v1/simulator/personas & GET /api/v1/clinical/patients
 * - POST /api/v1/simulator/select-patient validation, idle & live switching
 * - Strict per-patient history and AI prediction isolation (zero cross-patient bleed)
 */

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const simulatorService = require('../src/services/simulator.service');

describe('Unified 6-Patient Simulation Roster & Isolation (TASK-PATIENT-ROSTER)', () => {
  let caregiverToken = '';

  beforeEach(async () => {
    simulatorService.stop();
    simulatorService.selectPatient('VP-03');
    const cgRes = await request(app).post('/api/v1/auth/demo-login').send({ role: 'caregiver' });
    caregiverToken = cgRes.body.data.token;
  });

  afterEach(() => {
    simulatorService.stop();
    simulatorService.selectPatient('VP-03');
  });

  it('returns all 6 named patients on GET /api/v1/simulator/personas', async () => {
    const res = await request(app).get('/api/v1/simulator/personas');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 6);

    const names = res.body.data.map((p) => p.patientName);
    assert.deepEqual(names, [
      'Sarah Miller',
      'Elena Vance',
      'Alex Morgan',
      'Arthur Chen',
      'Rajesh Patel',
      'Liam Carter'
    ]);

    res.body.data.forEach((p) => {
      assert.ok(p.age >= 18);
      assert.ok(p.condition);
      assert.ok(p.riskTier);
      assert.ok(p.userId);
      assert.ok(p.deviceId);
    });
  });

  it('switches active patient via POST /api/v1/simulator/select-patient while idle and while running', async () => {
    const invalidRes = await request(app)
      .post('/api/v1/simulator/select-patient')
      .send({ personaId: 'VP-99' });
    assert.equal(invalidRes.status, 400);

    const switchIdleRes = await request(app)
      .post('/api/v1/simulator/select-patient')
      .send({ personaId: 'VP-04' });
    assert.equal(switchIdleRes.status, 200);
    assert.equal(switchIdleRes.body.source, 'simulation');
    assert.equal(switchIdleRes.body.data.status.personaId, 'VP-04');
    assert.equal(switchIdleRes.body.data.selectedPatient.patientName, 'Arthur Chen');

    const startRes = await request(app)
      .post('/api/v1/simulator/start')
      .send({ personaId: 'VP-04', intervalMs: 5000 });
    assert.equal(startRes.status, 200);

    const switchLiveRes = await request(app)
      .post('/api/v1/simulator/select-patient')
      .send({ personaId: 'VP-02' });
    assert.equal(switchLiveRes.status, 200);
    assert.equal(switchLiveRes.body.data.status.personaId, 'VP-02');
    assert.equal(switchLiveRes.body.data.status.isRunning, true);
    assert.equal(switchLiveRes.body.data.selectedPatient.patientName, 'Elena Vance');

    const statusRes = await request(app).get('/api/v1/simulator/status');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.data.personaId, 'VP-02');
    assert.equal(statusRes.body.data.selectedPatient.patientName, 'Elena Vance');
  });

  it('isolates CGM history and predictions strictly per patient persona without cross-patient bleed', async () => {
    const now = Date.now();
    const resVp01 = await request(app)
      .post('/api/v1/cgm/readings')
      .send({
        deviceId: 'VIRTUAL_CGM_VP01',
        personaId: 'VP-01',
        userId: 'usr_patient_01',
        patientName: 'Sarah Miller',
        glucose: 93,
        timestamp: new Date(now - 60000).toISOString(),
        source: 'simulation'
      });
    assert.equal(resVp01.status, 201);

    const resVp04 = await request(app)
      .post('/api/v1/cgm/readings')
      .send({
        deviceId: 'VIRTUAL_CGM_VP04',
        personaId: 'VP-04',
        userId: 'usr_patient_04',
        patientName: 'Arthur Chen',
        glucose: 214,
        timestamp: new Date(now - 30000).toISOString(),
        source: 'simulation'
      });
    assert.equal(resVp04.status, 201);

    const histVp01 = await request(app).get('/api/v1/cgm/history?personaId=VP-01&hours=1');
    assert.equal(histVp01.status, 200);
    assert.ok(histVp01.body.data.length >= 1);
    assert.ok(histVp01.body.data.every((r) => r.personaId === 'VP-01' || r.deviceId === 'VIRTUAL_CGM_VP01'));
    assert.ok(!histVp01.body.data.some((r) => r.glucose === 214));

    const histVp04 = await request(app).get('/api/v1/cgm/history?personaId=VP-04&hours=1');
    assert.equal(histVp04.status, 200);
    assert.ok(histVp04.body.data.length >= 1);
    assert.ok(histVp04.body.data.every((r) => r.personaId === 'VP-04' || r.deviceId === 'VIRTUAL_CGM_VP04'));
    assert.ok(!histVp04.body.data.some((r) => r.glucose === 93));

    const predVp01 = await request(app).get('/api/v1/cgm/prediction?personaId=VP-01');
    assert.equal(predVp01.status, 200);
    assert.equal(predVp01.body.data.personaId, 'VP-01');
  });

  it('returns all 6 named patients simultaneously on GET /api/v1/clinical/patients with active dashboard flag', async () => {
    await request(app).post('/api/v1/simulator/select-patient').send({ personaId: 'VP-05' });

    const res = await request(app)
      .get('/api/v1/clinical/patients')
      .set('Authorization', `Bearer ${caregiverToken}`);

    assert.equal(res.status, 200);
    assert.equal(res.body.count, 6);
    assert.equal(res.body.activePersonaId, 'VP-05');

    const activeCards = res.body.data.filter((p) => p.isActiveInDashboard);
    assert.equal(activeCards.length, 1);
    assert.equal(activeCards[0].id, 'VP-05');
    assert.equal(activeCards[0].patientName, 'Rajesh Patel');
  });
});
