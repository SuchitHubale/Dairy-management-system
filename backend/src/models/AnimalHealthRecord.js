const mongoose = require('mongoose');

const animalHealthRecordSchema = new mongoose.Schema(
  {
    animalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Animal',
      required: [true, 'Please provide an animal ID'],
    },
    recordDate: {
      type: Date,
      required: [true, 'Please provide the record date'],
      default: Date.now,
    },
    condition: {
      type: String,
      required: [true, 'Please provide the condition'],
      trim: true,
      maxlength: [200, 'Condition cannot exceed 200 characters'],
    },
    symptoms: [
      {
        type: String,
        trim: true,
      },
    ],
    diagnosis: {
      type: String,
      trim: true,
      maxlength: [500, 'Diagnosis cannot exceed 500 characters'],
    },
    treatment: {
      type: String,
      trim: true,
      maxlength: [500, 'Treatment cannot exceed 500 characters'],
    },
    veterinarian: {
      type: String,
      trim: true,
      maxlength: [100, 'Veterinarian name cannot exceed 100 characters'],
    },
    cost: {
      type: Number,
      default: 0,
      min: [0, 'Cost cannot be negative'],
    },
    followUpDate: {
      type: Date,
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
animalHealthRecordSchema.index({ animalId: 1, recordDate: -1 });

module.exports = mongoose.model('AnimalHealthRecord', animalHealthRecordSchema);
