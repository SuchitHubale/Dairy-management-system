const ProcessingBatch = require('../models/ProcessingBatch');
const Product = require('../models/Product');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all processing batches
 * @route   GET /api/processing
 * @access  Private
 */
const getAllBatches = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, branchId, status } = req.query;
    const query = {};

    if (branchId) query.branchId = branchId;
    if (status) query.status = status;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const count = await ProcessingBatch.countDocuments(query);
    const batches = await ProcessingBatch.find(query)
      .populate('branchId', 'name')
      .populate('processedBy', 'name')
      .populate('productOutputs.product', 'name category unit')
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
      data: batches,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get processing batch by ID
 * @route   GET /api/processing/:id
 * @access  Private
 */
const getBatchById = async (req, res, next) => {
  try {
    const batch = await ProcessingBatch.findById(req.params.id)
      .populate('branchId', 'name')
      .populate('processedBy', 'name')
      .populate('productOutputs.product', 'name category unit');

    if (!batch) {
      return next(new ErrorResponse(`Batch not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: batch,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create processing batch (start process)
 * @route   POST /api/processing
 * @access  Private/Admin, Branch Manager
 */
const createBatch = async (req, res, next) => {
  try {
    req.body.processedBy = req.user.id;
    const batch = await ProcessingBatch.create(req.body);

    res.status(201).json({
      success: true,
      data: batch,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update processing batch details
 * @route   PUT /api/processing/:id
 * @access  Private/Admin, Branch Manager
 */
const updateBatch = async (req, res, next) => {
  try {
    let batch = await ProcessingBatch.findById(req.params.id);

    if (!batch) {
      return next(new ErrorResponse(`Batch not found with id of ${req.params.id}`, 404));
    }

    if (batch.status === 'completed') {
      return next(new ErrorResponse('Cannot update a completed batch', 400));
    }

    batch = await ProcessingBatch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: batch,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete processing batch
 * @route   DELETE /api/processing/:id
 * @access  Private/Admin
 */
const deleteBatch = async (req, res, next) => {
  try {
    const batch = await ProcessingBatch.findById(req.params.id);

    if (!batch) {
      return next(new ErrorResponse(`Batch not found with id of ${req.params.id}`, 404));
    }

    if (batch.status === 'completed') {
      return next(new ErrorResponse('Cannot delete a completed processing batch', 400));
    }

    await batch.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Processing batch deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Complete batch (credit output products to stock)
 * @route   PUT /api/processing/:id/complete
 * @access  Private/Admin, Branch Manager
 */
const completeBatch = async (req, res, next) => {
  try {
    const batch = await ProcessingBatch.findById(req.params.id);

    if (!batch) {
      return next(new ErrorResponse(`Batch not found with id of ${req.params.id}`, 404));
    }

    if (batch.status !== 'in_progress') {
      return next(new ErrorResponse('Batch is not in progress', 400));
    }

    // Credit outputs to product stocks
    for (const output of batch.productOutputs) {
      const product = await Product.findById(output.product);
      if (product) {
        product.stock += output.quantity;
        await product.save();
      }
    }

    batch.status = 'completed';
    batch.endDate = new Date();
    await batch.save();

    res.status(200).json({
      success: true,
      message: 'Batch completed and stock credited',
      data: batch,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get batches by branch
 * @route   GET /api/processing/branch/:branchId
 * @access  Private
 */
const getBatchesByBranch = async (req, res, next) => {
  try {
    const batches = await ProcessingBatch.find({ branchId: req.params.branchId })
      .populate('productOutputs.product', 'name unit')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: batches.length,
      data: batches,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  completeBatch,
  getBatchesByBranch,
};
