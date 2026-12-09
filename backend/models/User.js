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
    passwordHash: {
      type: String,
      required: true,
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
