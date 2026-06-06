const mongoose = require('mongoose');

const vaccinationSchema = new mongoose.Schema(
  {
    animalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Animal',
      required: [true, 'Please provide an animal ID'],
    },
    vaccineName: {
      type: String,
      required: [true, 'Please provide the vaccine name'],
      trim: true,
      maxlength: [100, 'Vaccine name cannot exceed 100 characters'],
    },
    dateAdministered: {
      type: Date,
      required: [true, 'Please provide the date administered'],
      default: Date.now,
    },
    nextDueDate: {
      type: Date,
    },
    administeredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    batchNumber: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
  },
  {
    timestamps: true,
  }
);

// Index for upcoming vaccination queries
vaccinationSchema.index({ nextDueDate: 1 });
vaccinationSchema.index({ animalId: 1, dateAdministered: -1 });

module.exports = mongoose.model('Vaccination', vaccinationSchema);
