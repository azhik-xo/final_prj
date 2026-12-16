/**
 * GlucoGuard Role-Based Access Control (RBAC) & Authentication Tests (TASK-M8-01)
 *
 * Verifies:
 * - Zero-dependency HS256 JWT signing/verification & scrypt password hashing
 * - POST /api/v1/auth/register (success, validation errors, duplicate email 409)
 * - POST /api/v1/auth/login (success, invalid credentials 401)
 * - POST /api/v1/auth/demo-login (patient, caregiver, doctor)
 * - GET /api/v1/auth/me (authenticated profile vs 401 unauthenticated)
 * - RBAC enforcement across /api/v1/clinical/* (401 unauth, 403 insufficient role)
 */

const { describe, it, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const { resetInMemoryUsers } = require('../src/models/user.model');
const { signToken, verifyToken, hashPassword, verifyPassword } = require('../src/modules/auth/jwt');

describe('Auth & RBAC Security Layer (TASK-M8-01)', () => {
  beforeEach(() => {
    resetInMemoryUsers();
  });

  describe('Crypto & JWT Primitives', () => {
    it('signs and verifies HS256 JWT tokens and rejects tampering or expiration', () => {
      const token = signToken({ sub: 'u_1', role: 'doctor', email: 'doc@sim.test' });
      const claims = verifyToken(token);
      assert.equal(claims.sub, 'u_1');
      assert.equal(claims.role, 'doctor');
      assert.equal(claims.source, 'simulation');

      // Tamper payload
      const parts = token.split('.');
      const tampered = `${parts[0]}.${parts[1]}x.${parts[2]}`;
      assert.throws(() => verifyToken(tampered), /Invalid JWT/);

      // Expired token
      const expired = signToken({ sub: 'u_1', role: 'patient' }, { expiresInSeconds: -5 });
      assert.throws(() => verifyToken(expired), /expired/);
    });

    it('hashes and verifies passwords with salted scrypt', () => {
      const hash = hashPassword('MySecretPass#1');
      assert.ok(hash.includes(':'));
      assert.equal(verifyPassword('MySecretPass#1', hash), true);
      assert.equal(verifyPassword('WrongPass', hash), false);
    });
  });

  describe('POST /api/v1/auth/register & POST /api/v1/auth/login', () => {
    it('registers a new user, blocks duplicates (409), and logs in via password', async () => {
      const registerRes = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Priya Sharma',
          email: 'priya@glucoguard.sim',
          password: 'Password@2026',
          role: 'caregiver'
        });

      assert.equal(registerRes.status, 201);
      assert.equal(registerRes.body.success, true);
      assert.equal(registerRes.body.source, 'simulation');
      assert.ok(registerRes.body.data.token);
      assert.equal(registerRes.body.data.user.role, 'caregiver');
      assert.equal(registerRes.body.data.user.passwordHash, undefined);

      // Duplicate email rejected
      const dupRes = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Priya Dup',
          email: 'PRIYA@glucoguard.sim',
          password: 'Password@2026',
          role: 'patient'
        });
      assert.equal(dupRes.status, 409);

      // Login with valid credentials
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'priya@glucoguard.sim', password: 'Password@2026' });
      assert.equal(loginRes.status, 200);
      assert.equal(loginRes.body.success, true);
      assert.ok(loginRes.body.data.token);

      // Login with wrong password
      const badLogin = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'priya@glucoguard.sim', password: 'WrongPassword' });
      assert.equal(badLogin.status, 401);
    });

    it('validates registration fields and returns 400 on invalid payloads', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'A', email: 'not-an-email', password: '123', role: 'superadmin' });
      assert.equal(res.status, 400);
      assert.equal(res.body.success, false);
    });
  });

  describe('POST /api/v1/auth/demo-login & GET /api/v1/auth/me', () => {
    it('issues demo JWTs for patient, caregiver, and doctor and returns /me profile', async () => {
      for (const role of ['patient', 'caregiver', 'doctor']) {
        const demoRes = await request(app)
          .post('/api/v1/auth/demo-login')
          .send({ role });

        assert.equal(demoRes.status, 200);
        assert.equal(demoRes.body.data.user.role, role);
        assert.equal(demoRes.body.source, 'simulation');

        const meRes = await request(app)
          .get('/api/v1/auth/me')
          .set('Authorization', `Bearer ${demoRes.body.data.token}`);

        assert.equal(meRes.status, 200);
        assert.equal(meRes.body.data.user.role, role);
      }

      const unauthMe = await request(app).get('/api/v1/auth/me');
      assert.equal(unauthMe.status, 401);
      assert.equal(unauthMe.body.error, 'Authentication required');
    });
  });

  describe('RBAC Enforcement on /api/v1/clinical/*', () => {
    it('rejects unauthenticated requests with 401', async () => {
      const resPatients = await request(app).get('/api/v1/clinical/patients');
      assert.equal(resPatients.status, 401);
      assert.equal(resPatients.body.error, 'Authentication required');

      const resAgp = await request(app).get('/api/v1/clinical/agp/VP-03');
      assert.equal(resAgp.status, 401);

      const resNotes = await request(app).post('/api/v1/clinical/notes').send({});
      assert.equal(resNotes.status, 401);
    });

    it('enforces least-privilege role restrictions (403) for patient vs caregiver vs doctor', async () => {
      const patientLogin = await request(app).post('/api/v1/auth/demo-login').send({ role: 'patient' });
      const caregiverLogin = await request(app).post('/api/v1/auth/demo-login').send({ role: 'caregiver' });
      const doctorLogin = await request(app).post('/api/v1/auth/demo-login').send({ role: 'doctor' });

      const patientToken = patientLogin.body.data.token;
      const caregiverToken = caregiverLogin.body.data.token;
      const doctorToken = doctorLogin.body.data.token;

      // Patient CANNOT view multi-patient roster
      const pPatients = await request(app)
        .get('/api/v1/clinical/patients')
        .set('Authorization', `Bearer ${patientToken}`);
      assert.equal(pPatients.status, 403);
      assert.equal(pPatients.body.error, 'Insufficient role permissions');

      // Patient CANNOT create physician notes
      const pNote = await request(app)
        .post('/api/v1/clinical/notes')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({ patientId: 'VP-03', assessment: 'Test', recommendations: 'Walk daily' });
      assert.equal(pNote.status, 403);

      // Patient CANNOT trigger caregiver remote acknowledgment
      const pAck = await request(app)
        .post('/api/v1/clinical/caregiver/acknowledge')
        .set('Authorization', `Bearer ${patientToken}`)
        .send({ alertId: 'alt_1', patientId: 'VP-03' });
      assert.equal(pAck.status, 403);

      // Caregiver CAN view multi-patient roster, CANNOT create physician notes
      const cgPatients = await request(app)
        .get('/api/v1/clinical/patients')
        .set('Authorization', `Bearer ${caregiverToken}`);
      assert.equal(cgPatients.status, 200);

      const cgNote = await request(app)
        .post('/api/v1/clinical/notes')
        .set('Authorization', `Bearer ${caregiverToken}`)
        .send({ patientId: 'VP-03', assessment: 'Test', recommendations: 'Walk daily' });
      assert.equal(cgNote.status, 403);

      // Doctor CAN access AGP and author notes
      const docAgp = await request(app)
        .get('/api/v1/clinical/agp/VP-03')
        .set('Authorization', `Bearer ${doctorToken}`);
      assert.equal(docAgp.status, 200);
    });
  });
});
