/**
 * GlucoGuard Authentication & Role-Based Access Control Middleware (TASK-M8-01)
 *
 * Verifies Bearer HS256 JWT tokens and enforces least-privilege clinical role
 * checks across protected routes per ADR-013.
 *
 * @module middleware/auth.middleware
 */

const { verifyToken } = require('../modules/auth/jwt');

/**
 * Extracts and verifies a Bearer JWT from `Authorization` header.
 * Returns HTTP 401 when missing, malformed, or expired.
 */
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      status: 'error',
      error: 'Authentication required',
      message: 'Authentication required. Provide a valid Bearer JWT token.',
      source: 'simulation'
    });
  }

  const token = authHeader.slice(7).trim();
  try {
    const claims = verifyToken(token);
    req.user = {
      id: claims.sub,
      email: claims.email,
      name: claims.name,
      role: claims.role,
      patientId: claims.patientId || 'VP-03'
    };
    return next();
  } catch (err) {
    return res.status(401).json({
      success: false,
      status: 'error',
      error: 'Authentication required',
      message: `Invalid or expired authentication token: ${err.message}`,
      source: 'simulation'
    });
  }
}

/**
 * Enforces that `req.user.role` is included in `allowedRoles`.
 * Returns HTTP 403 when authenticated user lacks required permissions.
 */
function requireRole(...allowedRoles) {
  const normalizedAllowed = allowedRoles.map((r) => String(r).toLowerCase());

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        status: 'error',
        error: 'Authentication required',
        source: 'simulation'
      });
    }

    const userRole = String(req.user.role || '').toLowerCase();
    if (!normalizedAllowed.includes(userRole)) {
      return res.status(403).json({
        success: false,
        status: 'error',
        error: 'Insufficient role permissions',
        message: `Role "${req.user.role}" is not authorized for this resource. Allowed roles: ${normalizedAllowed.join(', ')}.`,
        source: 'simulation'
      });
    }

    return next();
  };
}

module.exports = {
  authenticate,
  requireRole
};
