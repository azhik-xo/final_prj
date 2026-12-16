/**
 * GlucoGuard User Account Model & Simulation Seed Store (TASK-M8-01)
 *
 * Defines Mongoose User schema (`patient`, `caregiver`, `doctor`) and an
 * offline/test in-memory fallback store pre-seeded with 3 deterministic
 * simulation accounts per ADR-013.
 *
 * @module models/user.model
 */

const mongoose = require('mongoose');
const { hashPassword } = require('../modules/auth/jwt');

const VALID_ROLES = ['patient', 'caregiver', 'doctor'];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true
    },
    passwordHash: {
      type: String,
      required: true
    },
    role: {
      type: String,
      required: true,
      enum: VALID_ROLES,
      default: 'patient'
    },
    patientId: {
      type: String,
      default: 'VP-03',
      trim: true
    },
    source: {
      type: String,
      default: 'simulation',
      enum: ['simulation']
    }
  },
  {
    timestamps: true,
    collection: 'Users'
  }
);

const User = mongoose.models.User || mongoose.model('User', userSchema, 'Users');

const DEMO_ACCOUNT_SEEDS = [
  {
    id: 'usr_sim_patient_01',
    name: 'Alex Morgan (Patient)',
    email: 'patient@glucoguard.sim',
    passwordHash: hashPassword('Patient@123'),
    role: 'patient',
    patientId: 'VP-03',
    source: 'simulation'
  },
  {
    id: 'usr_sim_caregiver_01',
    name: 'Abdul Ashik (Primary Caregiver)',
    email: 'caregiver@glucoguard.sim',
    passwordHash: hashPassword('Caregiver@123'),
    role: 'caregiver',
    patientId: 'VP-03',
    source: 'simulation'
  },
  {
    id: 'usr_sim_doctor_01',
    name: 'Dr. Evelyn Reed, MD',
    email: 'doctor@glucoguard.sim',
    passwordHash: hashPassword('Doctor@123'),
    role: 'doctor',
    patientId: 'VP-03',
    source: 'simulation'
  }
];

const inMemoryUsers = DEMO_ACCOUNT_SEEDS.map((u) => ({
  ...u,
  _id: u.id,
  createdAt: new Date().toISOString()
}));

function getSafeUser(userDoc) {
  if (!userDoc) return null;
  const id = String(userDoc._id || userDoc.id);
  return {
    id,
    name: userDoc.name,
    email: userDoc.email,
    role: userDoc.role,
    patientId: userDoc.patientId || 'VP-03',
    source: 'simulation',
    createdAt: userDoc.createdAt || null
  };
}

async function ensureDemoAccountsSeeded() {
  if (mongoose.connection.readyState !== 1) return;
  for (const seed of DEMO_ACCOUNT_SEEDS) {
    await User.updateOne(
      { email: seed.email },
      {
        $set: {
          name: seed.name
        },
        $setOnInsert: {
          email: seed.email,
          passwordHash: seed.passwordHash,
          role: seed.role,
          patientId: seed.patientId,
          source: 'simulation'
        }
      },
      { upsert: true }
    );
  }
}

async function findByEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return null;

  if (mongoose.connection.readyState === 1) {
    await ensureDemoAccountsSeeded();
    return User.findOne({ email: normalized }).lean();
  }

  return inMemoryUsers.find((u) => u.email === normalized) || null;
}

async function findById(id) {
  if (!id) return null;
  const idStr = String(id);

  if (mongoose.connection.readyState === 1) {
    if (mongoose.isValidObjectId(idStr)) {
      const found = await User.findById(idStr).lean();
      if (found) return found;
    }
    return null;
  }

  return inMemoryUsers.find((u) => String(u._id) === idStr || u.id === idStr) || null;
}

async function findDemoByRole(role) {
  const normalizedRole = String(role || '').toLowerCase();
  if (!VALID_ROLES.includes(normalizedRole)) {
    return null;
  }
  const seed = DEMO_ACCOUNT_SEEDS.find((s) => s.role === normalizedRole);
  if (!seed) return null;

  if (mongoose.connection.readyState === 1) {
    await ensureDemoAccountsSeeded();
    return User.findOne({ email: seed.email }).lean();
  }

  return inMemoryUsers.find((u) => u.email === seed.email) || null;
}

async function createUser({ name, email, passwordHash, role = 'patient', patientId = 'VP-03' }) {
  const normalizedEmail = String(email || '').trim().toLowerCase();
  const normalizedRole = VALID_ROLES.includes(role) ? role : 'patient';

  if (mongoose.connection.readyState === 1) {
    const created = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      role: normalizedRole,
      patientId: patientId || 'VP-03',
      source: 'simulation'
    });
    return created.toObject();
  }

  const newUser = {
    _id: `usr_mem_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
    name: String(name).trim(),
    email: normalizedEmail,
    passwordHash,
    role: normalizedRole,
    patientId: patientId || 'VP-03',
    source: 'simulation',
    createdAt: new Date().toISOString()
  };
  inMemoryUsers.push(newUser);
  return newUser;
}

function resetInMemoryUsers() {
  inMemoryUsers.length = 0;
  for (const seed of DEMO_ACCOUNT_SEEDS) {
    inMemoryUsers.push({
      ...seed,
      _id: seed.id,
      createdAt: new Date().toISOString()
    });
  }
}

module.exports = {
  User,
  VALID_ROLES,
  DEMO_ACCOUNT_SEEDS,
  getSafeUser,
  findByEmail,
  findById,
  findDemoByRole,
  createUser,
  resetInMemoryUsers
};
