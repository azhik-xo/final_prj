/**
 * GlucoGuard Authentication Controller (TASK-M8-01)
 *
 * Handles account registration, password verification login,
 * 1-click simulation demo role login, and `/me` session inspection.
 *
 * @module controllers/auth.controller
 */

const {
  VALID_ROLES,
  getSafeUser,
  findByEmail,
  findById,
  findDemoByRole,
  createUser
} = require('../models/user.model');
const {
  signToken,
  hashPassword,
  verifyPassword
} = require('../modules/auth/jwt');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function issueSession(userDoc) {
  const safeUser = getSafeUser(userDoc);
  const token = signToken({
    sub: safeUser.id,
    email: safeUser.email,
    name: safeUser.name,
    role: safeUser.role,
    patientId: safeUser.patientId
  });
  return { token, user: safeUser };
}

/**
 * POST /api/v1/auth/register
 */
async function register(req, res) {
  try {
    const { name, email, password, role = 'patient', patientId = 'VP-03' } = req.body || {};

    if (!name || String(name).trim().length < 2) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Name is required (minimum 2 characters).',
        source: 'simulation'
      });
    }

    const normalizedEmail = String(email || '').trim().toLowerCase();
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'A valid email address is required.',
        source: 'simulation'
      });
    }

    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Password must be at least 6 characters long.',
        source: 'simulation'
      });
    }

    const normalizedRole = String(role || 'patient').toLowerCase();
    if (!VALID_ROLES.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: `Invalid role "${role}". Valid roles: ${VALID_ROLES.join(', ')}.`,
        source: 'simulation'
      });
    }

    const existing = await findByEmail(normalizedEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        status: 'error',
        message: 'An account with this email already exists.',
        source: 'simulation'
      });
    }

    const passwordHash = hashPassword(String(password));
    const userDoc = await createUser({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: normalizedRole,
      patientId: patientId || 'VP-03'
    });

    const session = issueSession(userDoc);
    return res.status(201).json({
      success: true,
      status: 'created',
      message: 'Simulation account created successfully.',
      data: session,
      source: 'simulation'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      status: 'error',
      message: `Registration failed: ${err.message}`,
      source: 'simulation'
    });
  }
}

/**
 * POST /api/v1/auth/login
 */
async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: 'Email and password are required.',
        source: 'simulation'
      });
    }

    const userDoc = await findByEmail(email);
    if (!userDoc || !verifyPassword(String(password), userDoc.passwordHash)) {
      return res.status(401).json({
        success: false,
        status: 'error',
        message: 'Invalid email or password.',
        source: 'simulation'
      });
    }

    const session = issueSession(userDoc);
    return res.status(200).json({
      success: true,
      status: 'ok',
      message: 'Signed in successfully.',
      data: session,
      source: 'simulation'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      status: 'error',
      message: `Login failed: ${err.message}`,
      source: 'simulation'
    });
  }
}

/**
 * POST /api/v1/auth/demo-login
 * 1-click simulation role login (`patient`, `caregiver`, `doctor`).
 */
async function demoLogin(req, res) {
  try {
    const { role } = req.body || {};
    const normalizedRole = String(role || '').toLowerCase();

    if (!VALID_ROLES.includes(normalizedRole)) {
      return res.status(400).json({
        success: false,
        status: 'error',
        message: `Invalid demo role "${role}". Choose patient, caregiver, or doctor.`,
        source: 'simulation'
      });
    }

    const userDoc = await findDemoByRole(normalizedRole);
    if (!userDoc) {
      return res.status(404).json({
        success: false,
        status: 'error',
        message: `Demo account for role "${normalizedRole}" not found.`,
        source: 'simulation'
      });
    }

    const session = issueSession(userDoc);
    return res.status(200).json({
      success: true,
      status: 'ok',
      message: `Signed in as simulation ${normalizedRole}.`,
      data: session,
      source: 'simulation'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      status: 'error',
      message: `Demo login failed: ${err.message}`,
      source: 'simulation'
    });
  }
}

/**
 * GET /api/v1/auth/me
 */
async function getMe(req, res) {
  try {
    const dbUser = await findById(req.user?.id);
    const userPayload = dbUser ? getSafeUser(dbUser) : {
      id: req.user.id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
      patientId: req.user.patientId || 'VP-03',
      source: 'simulation'
    };

    return res.status(200).json({
      success: true,
      status: 'ok',
      data: { user: userPayload },
      source: 'simulation'
    });
  } catch (err) {
    return res.status(500).json({
      success: false,
      status: 'error',
      message: `Failed to retrieve session profile: ${err.message}`,
      source: 'simulation'
    });
  }
}

module.exports = {
  register,
  login,
  demoLogin,
  getMe
};
