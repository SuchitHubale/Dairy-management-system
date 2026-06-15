const mongoose = require('mongoose');

const animalSchema = new mongoose.Schema(
  {
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Branch',
      required: [true, 'Please provide a branch ID'],
    },
    tagNumber: {
      type: String,
      required: [true, 'Please provide a tag number'],
      unique: true,
      trim: true,
    },
    breed: {
      type: String,
      required: [true, 'Please provide the breed'],
      trim: true,
    },
    species: {
      type: String,
      enum: {
        values: ['cow', 'buffalo', 'goat'],
        message: '{VALUE} is not a valid species',
      },
      default: 'cow',
    },
    gender: {
      type: String,
      enum: {
        values: ['male', 'female'],
        message: '{VALUE} is not a valid gender',
      },
      required: [true, 'Please provide the gender'],
    },
    dateOfBirth: {
      type: Date,
    },
    weight: {
      type: Number,
      min: [0, 'Weight cannot be negative'],
    },
    status: {
      type: String,
      enum: {
        values: ['active', 'sick', 'dry', 'sold', 'deceased'],
        message: '{VALUE} is not a valid status',
      },
      default: 'active',
    },
    lactationStatus: {
      type: String,
      enum: {
        values: ['lactating', 'dry', 'pregnant', 'not_applicable'],
        message: '{VALUE} is not a valid lactation status',
      },
      default: 'not_applicable',
    },
    purchaseDate: {
      type: Date,
    },
    purchasePrice: {
      type: Number,
      min: [0, 'Purchase price cannot be negative'],
    },
    notes: {
      type: String,
      maxlength: [1000, 'Notes cannot exceed 1000 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Index for common queries
animalSchema.index({ branchId: 1, status: 1 });
animalSchema.index({ species: 1, breed: 1 });

module.exports = mongoose.model('Animal', animalSchema);
