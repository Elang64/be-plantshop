const jwt = require('jsonwebtoken');

const SECRET  = process.env.JWT_SECRET      || 'changeme_secret';
const EXPIRES = process.env.JWT_EXPIRES_IN  || '7d';

/**
 * Sign a JWT token for a given user payload.
 * @param {{ id: number, email: string, role: string }} payload
 */
const signToken = (payload) => jwt.sign(payload, SECRET, { expiresIn: EXPIRES });

/**
 * Verify a JWT token and return the decoded payload.
 * Throws if invalid or expired.
 */
const verifyToken = (token) => jwt.verify(token, SECRET);

module.exports = { signToken, verifyToken };
