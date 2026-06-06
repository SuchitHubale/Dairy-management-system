const mongoose = require('mongoose');

const processingBatchSchema = new mongoose.Schema(
  {
    batchNumber: { type: String, required: true, unique: true },
    branchId: { type: mongoose.Schema.Types.ObjectId, ref: 'Branch', required: true },
    milkInputLiters: { type: Number, required: true, min: 0 },
    productOutputs: [
      {
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
        quantity: Number,
        unit: String,
      },
    ],
    startDate: { type: Date, required: true, default: Date.now },
    endDate: Date,
    status: {
      type: String,
      enum: ['in_progress', 'completed', 'cancelled'],
      default: 'in_progress',
    },
    processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    notes: String,
  },
  { timestamps: true }
);

processingBatchSchema.pre('save', async function (next) {
  if (!this.batchNumber || this.isNew) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('ProcessingBatch').countDocuments();
    this.batchNumber = `BATCH-${year}-${String(count + 1).padStart(3, '0')}`;
  }
  next();
});

module.exports = mongoose.model('ProcessingBatch', processingBatchSchema);
