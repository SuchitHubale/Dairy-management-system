const Shift = require('../models/Shift');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all shifts
 * @route   GET /api/shifts
 * @access  Private
 */
const getAllShifts = async (req, res, next) => {
  try {
    const { branchId } = req.query;
    const query = {};
    if (branchId) query.branchId = branchId;

    const shifts = await Shift.find(query).populate('branchId', 'name');

    res.status(200).json({
      success: true,
      count: shifts.length,
      data: shifts,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get shift by ID
 * @route   GET /api/shifts/:id
 * @access  Private
 */
const getShiftById = async (req, res, next) => {
  try {
    const shift = await Shift.findById(req.params.id).populate('branchId', 'name');

    if (!shift) {
      return next(new ErrorResponse(`Shift not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: shift,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create a shift
 * @route   POST /api/shifts
 * @access  Private/Admin, Branch Manager
 */
const createShift = async (req, res, next) => {
  try {
    const shift = await Shift.create(req.body);

    res.status(201).json({
      success: true,
      data: shift,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update a shift
 * @route   PUT /api/shifts/:id
 * @access  Private/Admin, Branch Manager
 */
const updateShift = async (req, res, next) => {
  try {
    let shift = await Shift.findById(req.params.id);

    if (!shift) {
      return next(new ErrorResponse(`Shift not found with id of ${req.params.id}`, 404));
    }

    shift = await Shift.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: shift,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a shift
 * @route   DELETE /api/shifts/:id
 * @access  Private/Admin
 */
const deleteShift = async (req, res, next) => {
  try {
    const shift = await Shift.findById(req.params.id);

    if (!shift) {
      return next(new ErrorResponse(`Shift not found with id of ${req.params.id}`, 404));
    }

    await shift.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Shift deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllShifts,
  getShiftById,
  createShift,
  updateShift,
  deleteShift,
};
