const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['Electronics', 'Keys', 'Bags', 'Wallets', 'Clothing', 'Documents', 'Pets', 'Jewelry', 'Other'],
    },
    type: {
      type: String,
      required: [true, 'Type (lost or found) is required'],
      enum: ['lost', 'found'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    images: [
      {
        type: String,
      },
    ],
    location: {
      address: { type: String, default: 'Unspecified Location' },
      lat: { type: Number, default: 40.7128 },
      lng: { type: Number, default: -74.006 },
      city: { type: String, default: 'New York' },
    },
    dateLostFound: {
      type: Date,
      default: Date.now,
    },
    contactInfo: {
      email: String,
      phone: String,
      hideContact: { type: Boolean, default: false },
    },
    status: {
      type: String,
      enum: ['reported', 'matched', 'claimed', 'returned'],
      default: 'reported',
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    claimedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    matchedItems: [
      {
        item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item' },
        score: Number,
      },
    ],
    tags: [{ type: String, trim: true }],
    qrCode: { type: String },
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Text index for search
itemSchema.index({ title: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('Item', itemSchema);
