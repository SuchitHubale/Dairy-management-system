const mongoose = require('mongoose');

const branchSchema = new mongoose.Schema(
  {
    farmId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farm',
      required: [true, 'Please provide a farm ID'],
    },
    name: {
      type: String,
      required: [true, 'Please provide a branch name'],
      trim: true,
      maxlength: [100, 'Branch name cannot exceed 100 characters'],
    },
    managerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      zipCode: { type: String, trim: true },
    },
    capacityAnimals: {
      type: Number,
      default: 0,
      min: [0, 'Capacity cannot be negative'],
    },
    contactPhone: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound index: branch name unique within a farm
branchSchema.index({ farmId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Branch', branchSchema);
