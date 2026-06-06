const FarmerPayment = require('../models/FarmerPayment');
const MilkCollection = require('../models/MilkCollection');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all payments
 * @route   GET /api/farmer-payments
 * @access  Private
 */
const getAllPayments = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, farmerId, status } = req.query;
    const query = {};

    if (farmerId) query.farmerId = farmerId;
    if (status) query.status = status;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const count = await FarmerPayment.countDocuments(query);
    const payments = await FarmerPayment.find(query)
      .populate('farmerId', 'name farmerId phone')
      .sort('-createdAt')
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.status(200).json({
      success: true,
      count,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalPages: Math.ceil(count / limitNum),
      },
      data: payments,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get payment by ID
 * @route   GET /api/farmer-payments/:id
 * @access  Private
 */
const getPaymentById = async (req, res, next) => {
  try {
    const payment = await FarmerPayment.findById(req.params.id).populate('farmerId', 'name farmerId phone bankAccount');

    if (!payment) {
      return next(new ErrorResponse(`Payment record not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create payment cycle (Calculate from milk collections)
 * @route   POST /api/farmer-payments
 * @access  Private/Admin, Branch Manager
 */
const createPaymentCycle = async (req, res, next) => {
  try {
    const { farmerId, cycleStartDate, cycleEndDate, bonusAmount, deductions, notes } = req.body;

    const startDate = new Date(cycleStartDate);
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date(cycleEndDate);
    endDate.setHours(23, 59, 59, 999);

    // Aggregate milk collections
    const collections = await MilkCollection.find({
      farmerId,
      collectionDate: { $gte: startDate, $lte: endDate },
    });

    if (collections.length === 0) {
      return next(new ErrorResponse('No milk collections found for the specified period', 400));
    }

    let totalQuantity = 0;
    let totalAmount = 0;

    collections.forEach((col) => {
      totalQuantity += col.quantityLiters;
      totalAmount += col.totalAmount;
    });

    const payment = await FarmerPayment.create({
      farmerId,
      cycleStartDate: startDate,
      cycleEndDate: endDate,
      totalMilkQuantity: totalQuantity,
      totalAmount: totalAmount,
      bonusAmount: bonusAmount || 0,
      deductions: deductions || 0,
      notes,
      status: 'calculated',
    });

    res.status(201).json({
      success: true,
      data: payment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update payment details
 * @route   PUT /api/farmer-payments/:id
 * @access  Private/Admin, Branch Manager
 */
const updatePayment = async (req, res, next) => {
  try {
    let payment = await FarmerPayment.findById(req.params.id);

    if (!payment) {
      return next(new ErrorResponse(`Payment not found with id of ${req.params.id}`, 404));
    }

    if (payment.status === 'paid') {
      return next(new ErrorResponse('Cannot update a completed payment', 400));
    }

    payment = await FarmerPayment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    await payment.save(); // triggers calculations

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Approve payment
 * @route   PUT /api/farmer-payments/:id/approve
 * @access  Private/Admin
 */
const approvePayment = async (req, res, next) => {
  try {
    const payment = await FarmerPayment.findById(req.params.id);

    if (!payment) {
      return next(new ErrorResponse(`Payment not found with id of ${req.params.id}`, 404));
    }

    if (payment.status !== 'calculated') {
      return next(new ErrorResponse('Only calculated payments can be approved', 400));
    }

    payment.status = 'approved';
    await payment.save();

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Mark payment as paid
 * @route   PUT /api/farmer-payments/:id/pay
 * @access  Private/Admin
 */
const markAsPaid = async (req, res, next) => {
  try {
    const { paymentMethod, notes } = req.body;
    const payment = await FarmerPayment.findById(req.params.id);

    if (!payment) {
      return next(new ErrorResponse(`Payment not found with id of ${req.params.id}`, 404));
    }

    if (payment.status !== 'approved') {
      return next(new ErrorResponse('Payment must be approved before marking as paid', 400));
    }

    payment.status = 'paid';
    payment.paidDate = new Date();
    payment.paymentMethod = paymentMethod || 'cash';
    if (notes) payment.notes = notes;

    await payment.save();

    res.status(200).json({
      success: true,
      data: payment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get payments for specific farmer
 * @route   GET /api/farmer-payments/farmer/:farmerId
 * @access  Private
 */
const getPaymentsByFarmer = async (req, res, next) => {
  try {
    const payments = await FarmerPayment.find({ farmerId: req.params.farmerId }).sort('-cycleEndDate');

    res.status(200).json({
      success: true,
      count: payments.length,
      data: payments,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllPayments,
  getPaymentById,
  createPaymentCycle,
  updatePayment,
  approvePayment,
  markAsPaid,
  getPaymentsByFarmer,
};
