const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createHash, randomInt } = require('crypto');

const User = require('../models/User');
const authenticate = require('../middleware/authenticate');
const { createError } = require('../middleware/errorHandler');
const { sendAuthEmail } = require('../config/mailer');
const { getDefaultCurrencyForCountry, getEffectivePlan } = require('../config/plans');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VERIFICATION_TTL_MS = 10 * 60 * 1000;
const PASSWORD_RESET_OTP_TTL_MS = 10 * 60 * 1000;
const EMAIL_COOLDOWN_MS = 60 * 1000;
const VERIFICATION_OTP_MAX_ATTEMPTS = 5;
const PASSWORD_RESET_OTP_MAX_ATTEMPTS = 5;

function makeOtp() {
  return String(randomInt(0, 1_000_000)).padStart(6, '0');
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function isUserVerified(user) {
  // emailVerified supports records created before isVerified was introduced.
  return user.isVerified === true || user.emailVerified === true;
}

async function sendVerificationEmail(email, otp) {
  await sendAuthEmail({
    to: email,
    subject: 'Your InvoiceFlow verification code',
    text: `Your InvoiceFlow verification code is ${otp}. It expires in 10 minutes. If you did not create an account, you can ignore this email.`,
    html: `<p>Welcome to InvoiceFlow.</p><p>Your 6-digit verification code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:8px">${otp}</p><p>This code expires in 10 minutes. If you did not create an account, you can ignore this email.</p>`,
  });
}

async function sendPasswordResetOtpEmail(email, otp) {
  await sendAuthEmail({
    to: email,
    subject: 'Your InvoiceFlow password reset code',
    text: `Your InvoiceFlow password reset code is ${otp}. It expires in 10 minutes. If you did not request this, you can ignore this email.`,
    html: `<p>We received a request to reset your InvoiceFlow password.</p><p>Your 6-digit reset code is:</p><p style="font-size:28px;font-weight:bold;letter-spacing:8px">${otp}</p><p>This code expires in 10 minutes. If you did not request this, you can ignore this email.</p>`,
  });
}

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
  if (!secret) throw createError(500, 'SERVER_ERROR', 'JWT configuration missing');
  return jwt.sign({ userId: String(userId) }, secret, { expiresIn: '1d' });
}

// POST /api/auth/signup
router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};
    const countryInput = typeof req.body?.country === 'string' ? req.body.country.trim() : '';

    if (typeof name !== 'string' || !name.trim()) {
      return next(createError(400, 'VALIDATION_ERROR', 'Full name is required'));
    }
    if (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
      return next(createError(400, 'VALIDATION_ERROR', 'A valid email address is required'));
    }
    if (typeof password !== 'string' || password.length < 6) {
      return next(createError(400, 'VALIDATION_ERROR', 'Password must be at least 6 characters'));
    }

    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return next(createError(400, 'EMAIL_EXISTS', 'An account with this email already exists'));
    }

    const otp = makeOtp();
    const normalizedCountry = countryInput || 'IN';
    const user = new User({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      country: normalizedCountry,
      defaultCurrency: getDefaultCurrencyForCountry(normalizedCountry),
      plan: 'free',
      invoicesCreated: 0,
      signature: { type: 'typed', data: name.trim() },
      isVerified: false,
      emailVerified: false,
      verificationOtpHash: hashToken(otp),
      verificationOtpExpires: new Date(Date.now() + VERIFICATION_TTL_MS),
      verificationOtpAttempts: 0,
      verificationLastSentAt: new Date(),
    });
    await user.save();

    try {
      await sendVerificationEmail(normalizedEmail, otp);
    } catch (err) {
      console.error('SMTP ERROR:', err);
      await User.deleteOne({ _id: user._id });
      console.error('Verification email could not be sent:', err.message);
      return next(createError(503, 'EMAIL_UNAVAILABLE', 'We could not send the verification email. Check SMTP settings and try again.'));
    }

    return res.status(201).json({
      success: true,
      email: normalizedEmail,
      message: 'Account created. Check your email for the 6-digit verification code; it expires in 10 minutes.',
    });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
    if (!EMAIL_REGEX.test(email) || !/^\d{6}$/.test(otp)) {
      return next(createError(400, 'INVALID_VERIFICATION_CODE', 'Enter a valid email address and 6-digit code.'));
    }

    const user = await User.findOne({
      email,
      verificationOtpExpires: { $gt: new Date() },
      verificationOtpHash: { $ne: '' },
    }).select('+verificationOtpHash +verificationOtpExpires +verificationOtpAttempts +emailVerified');

    if (!user) {
      return next(createError(400, 'INVALID_VERIFICATION_CODE', 'That code is invalid or expired. Request a new code and try again.'));
    }
    if (user.verificationOtpAttempts >= VERIFICATION_OTP_MAX_ATTEMPTS) {
      user.verificationOtpHash = '';
      user.verificationOtpExpires = null;
      user.verificationOtpAttempts = 0;
      await user.save();
      return next(createError(400, 'INVALID_VERIFICATION_CODE', 'Too many attempts. Request a new verification code.'));
    }
    if (hashToken(otp) !== user.verificationOtpHash) {
      user.verificationOtpAttempts += 1;
      if (user.verificationOtpAttempts >= VERIFICATION_OTP_MAX_ATTEMPTS) {
        user.verificationOtpHash = '';
        user.verificationOtpExpires = null;
        user.verificationOtpAttempts = 0;
      }
      await user.save();
      return next(createError(400, 'INVALID_VERIFICATION_CODE', 'That code is incorrect. Check it and try again.'));
    }

    user.isVerified = true;
    user.emailVerified = true;
    user.verificationOtpHash = '';
    user.verificationOtpExpires = null;
    user.verificationOtpAttempts = 0;
    user.verificationLastSentAt = null;
    await user.save();

    const token = signToken(user._id);
    return res.status(200).json({
      success: true,
      token,
      user: sanitizeUser(user),
      message: 'Email verified. Your account is ready.',
    });
  } catch (error) {
    return next(error);
  }
});

// Retain support for verification links issued before OTP verification was introduced.
router.get('/verify-email/:token', async (req, res, next) => {
  try {
    const token = typeof req.params.token === 'string' ? req.params.token : '';
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return next(createError(400, 'INVALID_VERIFICATION_TOKEN', 'This verification link is invalid or expired.'));
    }

    const user = await User.findOne({
      verificationToken: hashToken(token),
      verificationTokenExpires: { $gt: new Date() },
    }).select('+verificationToken +verificationTokenExpires +emailVerified');

    if (!user) {
      return next(createError(400, 'INVALID_VERIFICATION_TOKEN', 'This verification link is invalid or expired.'));
    }

    user.isVerified = true;
    user.emailVerified = true;
    user.verificationToken = '';
    user.verificationTokenExpires = null;
    user.verificationLastSentAt = null;
    await user.save();
    return res.status(200).json({ success: true, message: 'Email verified. You can now log in.' });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/resend-otp — generic response avoids exposing registered addresses.
router.post('/resend-otp', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(email)) {
      return next(createError(400, 'VALIDATION_ERROR', 'Enter a valid email address'));
    }

    const user = await User.findOne({ email }).select(
      '+verificationOtpHash +verificationOtpExpires +verificationOtpAttempts +verificationLastSentAt +emailVerified'
    );
    const generic = {
      success: true,
      message: 'If this email has an unverified account, a new verification code has been sent.',
    };
    if (!user || isUserVerified(user)) return res.status(200).json(generic);

    const sentAt = user.verificationLastSentAt?.getTime() || 0;
    const remaining = EMAIL_COOLDOWN_MS - (Date.now() - sentAt);
    if (remaining > 0) {
      res.set('Retry-After', String(Math.ceil(remaining / 1000)));
      return next(createError(429, 'EMAIL_COOLDOWN', 'Please wait before requesting another verification code.'));
    }

    const otp = makeOtp();
    user.verificationOtpHash = hashToken(otp);
    user.verificationOtpExpires = new Date(Date.now() + VERIFICATION_TTL_MS);
    user.verificationOtpAttempts = 0;
    user.verificationLastSentAt = new Date();
    await user.save();
    try {
      await sendVerificationEmail(email, otp);
    } catch (emailError) {
      user.verificationOtpHash = '';
      user.verificationOtpExpires = null;
      user.verificationOtpAttempts = 0;
      user.verificationLastSentAt = null;
      await user.save();
      console.error('Verification email could not be resent:', emailError.message);
      return next(createError(503, 'EMAIL_UNAVAILABLE', 'We could not send the verification email. Please try again later.'));
    }

    return res.status(200).json(generic);
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/forgot-password — generic success prevents account enumeration.
router.post('/forgot-password', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(email)) {
      return next(createError(400, 'VALIDATION_ERROR', 'Enter a valid email address'));
    }

    const user = await User.findOne({ email }).select(
      '+resetPasswordOtpHash +resetPasswordOtpExpires +resetPasswordOtpAttempts +resetPasswordLastSentAt +emailVerified'
    );
    const generic = {
      success: true,
      message: 'If a verified account exists for this email, a password reset code has been sent.',
    };
    if (!user || !isUserVerified(user)) return res.status(200).json(generic);

    const sentAt = user.resetPasswordLastSentAt?.getTime() || 0;
    const hasLiveOtp = Boolean(
      user.resetPasswordOtpHash &&
      user.resetPasswordOtpExpires?.getTime() > Date.now()
    );
    if (hasLiveOtp && Date.now() - sentAt < EMAIL_COOLDOWN_MS) {
      return res.status(200).json(generic);
    }

    const otp = makeOtp();
    user.resetPasswordToken = '';
    user.resetPasswordExpires = null;
    user.resetPasswordOtpHash = hashToken(otp);
    user.resetPasswordOtpExpires = new Date(Date.now() + PASSWORD_RESET_OTP_TTL_MS);
    user.resetPasswordOtpAttempts = 0;
    user.resetPasswordLastSentAt = new Date();
    await user.save();
    try {
      await sendPasswordResetOtpEmail(email, otp);
    } catch (err) {
      console.error('SMTP ERROR:', err);
      user.resetPasswordToken = '';
      user.resetPasswordExpires = null;
      user.resetPasswordOtpHash = '';
      user.resetPasswordOtpExpires = null;
      user.resetPasswordOtpAttempts = 0;
      user.resetPasswordLastSentAt = null;
      await user.save();
      console.error('Password reset email could not be sent:', err.message);
      return next(createError(503, 'EMAIL_UNAVAILABLE', 'We could not send the password reset email. Please try again later.'));
    }

    return res.status(200).json(generic);
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/reset-password — verify a one-time code and update the password.
router.post('/reset-password', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const otp = typeof req.body?.otp === 'string' ? req.body.otp.trim() : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';

    if (!EMAIL_REGEX.test(email)) {
      return next(createError(400, 'VALIDATION_ERROR', 'Enter a valid email address'));
    }
    if (!/^\d{6}$/.test(otp)) {
      return next(createError(400, 'INVALID_RESET_CODE', 'Enter the 6-digit password reset code.'));
    }
    if (newPassword.length < 6) {
      return next(createError(400, 'VALIDATION_ERROR', 'Password must be at least 6 characters'));
    }

    const user = await User.findOne({
      email,
      resetPasswordOtpExpires: { $gt: new Date() },
      resetPasswordOtpHash: { $ne: '' },
    }).select(
      '+password +passwordHash +resetPasswordOtpHash +resetPasswordOtpExpires +resetPasswordOtpAttempts +resetPasswordToken +resetPasswordExpires'
    );
    if (!user) {
      return next(createError(400, 'INVALID_RESET_CODE', 'That code is invalid or expired. Request a new code and try again.'));
    }
    if (user.resetPasswordOtpAttempts >= PASSWORD_RESET_OTP_MAX_ATTEMPTS) {
      user.resetPasswordOtpHash = '';
      user.resetPasswordOtpExpires = null;
      user.resetPasswordOtpAttempts = 0;
      await user.save();
      return next(createError(400, 'INVALID_RESET_CODE', 'Too many attempts. Request a new password reset code.'));
    }
    if (hashToken(otp) !== user.resetPasswordOtpHash) {
      user.resetPasswordOtpAttempts += 1;
      if (user.resetPasswordOtpAttempts >= PASSWORD_RESET_OTP_MAX_ATTEMPTS) {
        user.resetPasswordOtpHash = '';
        user.resetPasswordOtpExpires = null;
        user.resetPasswordOtpAttempts = 0;
      }
      await user.save();
      return next(createError(400, 'INVALID_RESET_CODE', 'That code is invalid or expired. Check it and try again.'));
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.passwordHash = undefined;
    user.resetPasswordOtpHash = '';
    user.resetPasswordOtpExpires = null;
    user.resetPasswordOtpAttempts = 0;
    user.resetPasswordToken = '';
    user.resetPasswordExpires = null;
    user.resetPasswordLastSentAt = null;
    await user.save();

    return res.status(200).json({ success: true, message: 'Password updated. You can now log in.' });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/reset-password/:token — consume a one-time reset token.
router.post('/reset-password/:token', async (req, res, next) => {
  try {
    const token = typeof req.params.token === 'string' ? req.params.token : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!/^[a-f0-9]{64}$/i.test(token)) {
      return next(createError(400, 'INVALID_RESET_TOKEN', 'This password reset link is invalid or expired.'));
    }
    if (password.length < 6) {
      return next(createError(400, 'VALIDATION_ERROR', 'Password must be at least 6 characters'));
    }

    const user = await User.findOne({
      resetPasswordToken: hashToken(token),
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password +passwordHash +resetPasswordToken +resetPasswordExpires');
    if (!user) {
      return next(createError(400, 'INVALID_RESET_TOKEN', 'This password reset link is invalid or expired. Request a new one.'));
    }

    user.password = await bcrypt.hash(password, 10);
    user.passwordHash = undefined;
    user.resetPasswordToken = '';
    user.resetPasswordExpires = null;
    user.resetPasswordOtpHash = '';
    user.resetPasswordOtpExpires = null;
    user.resetPasswordOtpAttempts = 0;
    user.resetPasswordLastSentAt = null;
    await user.save();

    return res.status(200).json({ success: true, message: 'Password updated. You can now log in.' });
  } catch (error) {
    return next(error);
  }
});

// POST /api/auth/login
router.post('/login', async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!EMAIL_REGEX.test(email) || !password) {
      return next(createError(400, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    }

    const user = await User.findOne({ email }).select('+password +passwordHash +emailVerified');
    const storedHash = user?.password || user?.passwordHash;
    if (!user || !storedHash || !(await bcrypt.compare(password, storedHash))) {
      return next(createError(400, 'INVALID_CREDENTIALS', 'Invalid email or password'));
    }

    if (!isUserVerified(user)) {
      return next(createError(403, 'EMAIL_NOT_VERIFIED', 'Please verify your email first'));
    }

    const token = signToken(user._id);
    return res.status(200).json({ success: true, token, user: sanitizeUser(user) });
  } catch (error) {
    return next(error);
  }
});

// GET /api/auth/me
router.get('/me', authenticate, (req, res) => {
  res.status(200).json({ success: true, user: sanitizeUser(req.user) });
});

module.exports = router;
module.exports.sanitizeUser = sanitizeUser;
