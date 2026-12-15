const mongoose = require('mongoose');

const signatureSchema = new mongoose.Schema(
  {
    // Nested "type" requires { type: String } so Mongoose treats it as a field, not a type definition.
    type: {
      type: String,
      enum: ['typed', 'drawn', 'image'],
      default: 'typed',
    },
    data: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationToken: {
      // SHA-256 digest of the one-time email link token, never the raw token.
      type: String,
      default: '',
      select: false,
    },
    verificationTokenExpires: {
      type: Date,
      default: null,
      select: false,
    },
    verificationOtpHash: {
      // SHA-256 digest of the short-lived email verification code.
      type: String,
      default: '',
      select: false,
    },
    verificationOtpExpires: {
      type: Date,
      default: null,
      select: false,
    },
    verificationOtpAttempts: {
      type: Number,
      default: 0,
      min: 0,
      select: false,
    },
    verificationLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },
    resetPasswordToken: {
      // SHA-256 digest of the one-time password reset token.
      type: String,
      default: '',
      select: false,
    },
    resetPasswordOtpHash: {
      // SHA-256 digest of the short-lived password reset code.
      type: String,
      default: '',
      select: false,
    },
    resetPasswordOtpExpires: {
      type: Date,
      default: null,
      select: false,
    },
    resetPasswordOtpAttempts: {
      type: Number,
      default: 0,
      min: 0,
      select: false,
    },
    resetPasswordExpires: {
      type: Date,
      default: null,
      select: false,
    },
    resetPasswordLastSentAt: {
      type: Date,
      default: null,
      select: false,
    },
    // New accounts store bcrypt hashes in password. passwordHash remains
    // temporarily available to authenticate users created by the old schema.
    password: {
      type: String,
      default: undefined,
      select: false,
    },
    passwordHash: {
      type: String,
      default: undefined,
      select: false,
    },
    // Legacy field retained to read verified users created before the schema update.
    emailVerified: {
      type: Boolean,
      default: undefined,
      select: false,
    },
    country: {
      type: String,
      required: true,
      trim: true,
    },
    defaultCurrency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      default: 'USD',
    },
    plan: {
      type: String,
      enum: ['free', 'pro', 'advanced'],
      default: 'free',
    },
    planExpiresAt: {
      type: Date,
      default: null,
    },
    // Lifetime counter used for Free plan limits and sequential invoice numbers; never decreases on delete.
    invoicesCreated: {
      type: Number,
      default: 0,
      min: 0,
    },
    signature: {
      type: signatureSchema,
      default: () => ({ type: 'typed', data: '' }),
    },
    // Tracks per-day AI invoice note calls for Advanced-plan cost control (FR-12).
    aiNoteUsage: {
      date: {
        type: String,
        default: '',
      },
      count: {
        type: Number,
        default: 0,
        min: 0,
      },
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
