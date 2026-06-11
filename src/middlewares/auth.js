const { verifyToken } = require('../utils/jwt');
const { unauthorized, forbidden } = require('../utils/response');

/**
 * Middleware: verify JWT from Authorization header.
 * Attaches decoded user payload to req.user.
 */
const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return unauthorized(res, 'No token provided. Please login first.');
  }

  const token = authHeader.split(' ')[1];
  try {
    req.user = verifyToken(token);
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return unauthorized(res, 'Token has expired. Please login again.');
    }
    return unauthorized(res, 'Invalid token.');
  }
};

/**
 * Middleware factory: restrict access to certain roles.
 * @param {...string} roles - allowed roles, e.g. 'admin', 'staff', 'user'
 */
const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return unauthorized(res);
  if (!roles.includes(req.user.role)) {
    return forbidden(res, `Access denied. Required role(s): ${roles.join(', ')}.`);
  }
  next();
};

module.exports = { authenticate, authorize };
