const mongoose = require('mongoose');

const vehicleSchema = new mongoose.Schema(
  {
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ['truck', 'van', 'tanker', 'motorcycle', 'other'],
      required: [true, 'Vehicle type is required'],
    },
    capacity: String,
    fuelType: {
      type: String,
      enum: ['petrol', 'diesel', 'electric', 'cng'],
    },
    status: {
      type: String,
      enum: ['available', 'in_use', 'maintenance', 'retired'],
      default: 'available',
    },
    assignedDriver: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Employee',
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
    },
    lastMaintenanceDate: Date,
    nextMaintenanceDate: Date,
    insuranceExpiry: Date,
    notes: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model('Vehicle', vehicleSchema);
