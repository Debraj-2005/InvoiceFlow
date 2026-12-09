const mongoose = require('mongoose');

const lineItemSchema = new mongoose.Schema(
  {
    description: {
      type: String,
      required: true,
      trim: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const signatureSnapshotSchema = new mongoose.Schema(
  {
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

const invoiceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    invoiceNo: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'paid'],
      default: 'draft',
    },
    client: {
      name: {
        type: String,
        required: true,
        trim: true,
      },
      email: {
        type: String,
        default: '',
        lowercase: true,
        trim: true,
      },
      address: {
        type: String,
        default: '',
        trim: true,
      },
    },
    issueDate: {
      type: Date,
      required: true,
    },
    dueDate: {
      type: Date,
      default: null,
    },
    items: {
      type: [lineItemSchema],
      default: [],
    },
    taxPercent: {
      type: Number,
      default: 0,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    // Calculated on the backend so clients cannot tamper with totals.
    subtotal: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    taxAmount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    currency: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
      default: 'USD',
    },
    template: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      default: 'freelancer',
    },
    customization: {
      accentColor: {
        type: String,
        default: '#0067D6',
      },
      font: {
        type: String,
        default: 'Plus Jakarta Sans',
      },
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    aiGenerated: {
      type: Boolean,
      default: false,
    },
    // Snapshot copied from the user's profile when issued so past invoices stay unchanged.
    signature: {
      type: signatureSnapshotSchema,
      default: () => ({ type: 'typed', data: '' }),
    },
  },
  {
    timestamps: true,
  }
);

invoiceSchema.index({ user: 1, createdAt: -1 });
invoiceSchema.index({ user: 1, invoiceNo: 1 }, { unique: true });

module.exports = mongoose.model('Invoice', invoiceSchema);
