const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('../models/User');
const authenticate = require('../middleware/authenticate');
const { createError } = require('../middleware/errorHandler');
const {
  getDefaultCurrencyForCountry,
  getEffectivePlan,
} = require('../config/plans');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sanitizeUser(user) {
  const effective = getEffectivePlan(user);
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    country: user.country,
    defaultCurrency: user.defaultCurrency,
    plan: effective.plan,
    storedPlan: effective.storedPlan,
    isPlanExpired: effective.isExpired,
    planExpiresAt: effective.planExpiresAt,
    invoicesCreated: user.invoicesCreated,
    signature: user.signature,
    createdAt: user.createdAt,
  };
}

function signToken(userId) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw createError(500, 'SERVER_ERROR', 'JWT configuration missing');
  }
  return jwt.sign({ userId: String(userId) }, secret, { expiresIn: '1d' });
}

// POST /api/auth/signup
router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password, country } = req.body || {};

    if (!name || typeof name !== 'string' || !name.trim()) {
      return next(createError(400, 'VALIDATION_ERROR', 'Full name is required'));
    }

    if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return next(createError(400, 'VALIDATION_ERROR', 'A valid email address is required'));
    }

    if (!password || typeof password !== 'string' || password.length < 8) {
      return next(
        createError(400, 'VALIDATION_ERROR', 'Password must be at least 8 characters')
      );
    }

    if (!country || typeof country !== 'string' || !country.trim()) {
      return next(createError(400, 'VALIDATION_ERROR', 'Country is required'));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(
        createError(400, 'VALIDATION_ERROR', 'An account with this email already exists')
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const trimmedCountry = country.trim();
    const defaultCurrency = getDefaultCurrencyForCountry(trimmedCountry);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      country: trimmedCountry,
      defaultCurrency,
      plan: 'free',
      invoicesCreated: 0,
      signature: { type: 'typed', data: name.trim() },
    });

    const token = signToken(user._id);
    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!email || typeof email !== 'string' || !password || typeof password !== 'string') {
      return next(createError(400, 'VALIDATION_ERROR', 'Email and password are required'));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });

    // Always return the same generic message so callers cannot probe registered emails.
    if (!user) {
      return next(createError(401, 'UNAUTHORIZED', 'Invalid email or password'));
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return next(createError(401, 'UNAUTHORIZED', 'Invalid email or password'));
    }

    const token = signToken(user._id);
    res.status(200).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  res.status(200).json({
    success: true,
    user: sanitizeUser(req.user),
  });
});

module.exports = router;
module.exports.sanitizeUser = sanitizeUser;
