const mongoose = require('mongoose');

const farmerPaymentSchema = new mongoose.Schema(
  {
    farmerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Farmer',
      required: [true, 'Farmer is required'],
    },
    cycleStartDate: {
      type: Date,
      required: [true, 'Cycle start date is required'],
    },
    cycleEndDate: {
      type: Date,
      required: [true, 'Cycle end date is required'],
    },
    totalMilkQuantity: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    bonusAmount: { type: Number, default: 0 },
    deductions: { type: Number, default: 0 },
    netAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['pending', 'calculated', 'approved', 'paid'],
      default: 'pending',
    },
    paidDate: Date,
    paymentMethod: {
      type: String,
      enum: ['cash', 'bank_transfer', 'cheque'],
    },
    notes: String,
  },
  { timestamps: true }
);

// Calculate net amount before saving
farmerPaymentSchema.pre('save', function (next) {
  this.netAmount = this.totalAmount + this.bonusAmount - this.deductions;
  next();
});

module.exports = mongoose.model('FarmerPayment', farmerPaymentSchema);
