const mongoose = require('mongoose');

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Equipment name is required'],
      trim: true,
    },
    type: {
      type: String,
      required: [true, 'Equipment type is required'],
      trim: true,
    },
    serialNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
    },
    purchaseDate: Date,
    purchasePrice: {
      type: Number,
      min: [0, 'Purchase price cannot be negative'],
    },
    status: {
      type: String,
      enum: ['operational', 'maintenance', 'broken', 'retired'],
      default: 'operational',
    },
    lastMaintenanceDate: Date,
    nextMaintenanceDate: Date,
    warrantyExpiry: Date,
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Equipment', equipmentSchema);
