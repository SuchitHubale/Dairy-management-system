const mongoose = require('mongoose');

const milkCollectionSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: [true, 'Farmer is required'],
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: [true, 'Branch is required'],
    },
    session: {
      type: String,
      enum: ['morning', 'evening'],
      required: [true, 'Session (morning/evening) is required'],
    },
    collectionDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    quantityLiters: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [0.1, 'Quantity must be at least 0.1 liters'],
    },
    fatPercentage: {
      type: Number,
      required: [true, 'FAT percentage is required'],
      min: [0, 'FAT cannot be negative'],
      max: [15, 'FAT cannot exceed 15%'],
    },
    snfPercentage: {
      type: Number,
      required: [true, 'SNF percentage is required'],
      min: [0, 'SNF cannot be negative'],
      max: [15, 'SNF cannot exceed 15%'],
    },
    qualityGrade: {
      type: String,
      enum: ['A', 'B', 'C', 'D', 'rejected'],
      default: 'B',
    },
    ratePerLiter: {
      type: Number,
      required: [true, 'Rate per liter is required'],
      min: [0, 'Rate cannot be negative'],
    },
    totalAmount: {
      type: Number,
      default: 0,
    },
    collectedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    temperature: Number,
    remarks: String,
  },
  { timestamps: true }
);

// Calculate total amount
milkCollectionSchema.pre('save', function (next) {
  this.totalAmount = Math.round(this.quantityLiters * this.ratePerLiter * 100) / 100;
  next();
});

module.exports = mongoose.model('MilkCollection', milkCollectionSchema);
