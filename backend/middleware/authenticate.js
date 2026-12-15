const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { createError } = require('./errorHandler');

/**
 * Verifies the Bearer JWT and attaches the sanitized user document to req.user.
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(createError(401, 'UNAUTHORIZED', 'Authentication required'));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(createError(401, 'UNAUTHORIZED', 'Authentication required'));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(createError(500, 'SERVER_ERROR', 'JWT configuration missing'));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, secret);
    } catch {
      return next(createError(401, 'UNAUTHORIZED', 'Invalid or expired token'));
    }

    const user = await User.findById(decoded.userId).select(
      '-password -passwordHash -verificationToken -verificationTokenExpires -resetPasswordToken -resetPasswordExpires -verificationLastSentAt -resetPasswordLastSentAt'
    );
    if (!user) {
      return next(createError(401, 'UNAUTHORIZED', 'Invalid or expired token'));
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
}

module.exports = authenticate;
