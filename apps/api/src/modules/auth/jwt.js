/**
 * GlucoGuard Zero-Dependency Authentication & Crypto Utilities (TASK-M8-01)
 *
 * Implements RFC 7519 HS256 JWT signing/verification and salted scrypt
 * password hashing using Node.js built-in `node:crypto`.
 *
 * @module modules/auth/jwt
 */

const crypto = require('node:crypto');
const config = require('../../config');

const JWT_HEADER = { alg: 'HS256', typ: 'JWT' };

function base64UrlEncode(input) {
  const buffer = Buffer.isBuffer(input) ? input : Buffer.from(String(input), 'utf8');
  return buffer
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  let padded = String(str).replace(/-/g, '+').replace(/_/g, '/');
  while (padded.length % 4 !== 0) {
    padded += '=';
  }
  return Buffer.from(padded, 'base64').toString('utf8');
}

/**
 * Signs an HS256 JWT payload with configurable expiration.
 *
 * @param {object} payload - Claims object (e.g. sub, email, name, role, patientId)
 * @param {object} [options] - Optional { secret, expiresInSeconds }
 * @returns {string} Signed JWT token
 */
function signToken(payload, options = {}) {
  const secret = options.secret || config.jwtSecret;
  const ttl = Number.isFinite(options.expiresInSeconds)
    ? options.expiresInSeconds
    : config.jwtExpiresInSeconds || 86400;

  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + ttl,
    source: 'simulation'
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(JWT_HEADER));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  const signature = crypto
    .createHmac('sha256', secret)
    .update(signingInput)
    .digest();

  return `${signingInput}.${base64UrlEncode(signature)}`;
}

/**
 * Verifies an HS256 JWT signature and expiration timestamp.
 *
 * @param {string} token - Bearer token string
 * @param {string} [secret] - Optional secret override
 * @returns {object} Decoded claims payload
 * @throws {Error} When token is malformed, tampered, or expired
 */
function verifyToken(token, secret = config.jwtSecret) {
  if (!token || typeof token !== 'string') {
    throw new Error('Token is missing');
  }

  const parts = token.split('.');
  if (parts.length !== 3) {
    throw new Error('Malformed JWT structure');
  }

  const [encodedHeader, encodedPayload, encodedSig] = parts;
  const signingInput = `${encodedHeader}.${encodedPayload}`;

  let header;
  try {
    header = JSON.parse(base64UrlDecode(encodedHeader));
  } catch {
    throw new Error('Invalid JWT header');
  }

  if (!header || header.alg !== 'HS256') {
    throw new Error('Unsupported JWT algorithm');
  }

  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(signingInput).digest()
  );

  const actualBuf = Buffer.from(encodedSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (
    actualBuf.length !== expectedBuf.length ||
    !crypto.timingSafeEqual(actualBuf, expectedBuf)
  ) {
    throw new Error('Invalid JWT signature');
  }

  let claims;
  try {
    claims = JSON.parse(base64UrlDecode(encodedPayload));
  } catch {
    throw new Error('Invalid JWT payload');
  }

  const now = Math.floor(Date.now() / 1000);
  if (typeof claims.exp === 'number' && claims.exp <= now) {
    throw new Error('JWT token expired');
  }

  return claims;
}

/**
 * Hashes a plaintext password using salted scrypt.
 *
 * @param {string} password - Plaintext password
 * @returns {string} Stored format `<saltHex>:<derivedKeyHex>`
 */
function hashPassword(password) {
  if (!password || typeof password !== 'string') {
    throw new Error('Password must be a non-empty string');
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

/**
 * Verifies a plaintext password against a stored `<salt>:<hash>` string.
 *
 * @param {string} password - Plaintext candidate
 * @param {string} storedHash - Stored `<saltHex>:<derivedKeyHex>`
 * @returns {boolean} True when matching
 */
function verifyPassword(password, storedHash) {
  if (!password || !storedHash || typeof storedHash !== 'string') {
    return false;
  }
  const parts = storedHash.split(':');
  if (parts.length !== 2) {
    return false;
  }
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) {
    return false;
  }
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

module.exports = {
  signToken,
  verifyToken,
  hashPassword,
  verifyPassword
};
