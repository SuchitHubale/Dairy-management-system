const Vehicle = require('../models/Vehicle');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all vehicles
 * @route   GET /api/vehicles
 * @access  Private
 */
const getAllVehicles = async (req, res, next) => {
  try {
    const { branchId, status } = req.query;
    const query = {};

    if (branchId) query.branchId = branchId;
    if (status) query.status = status;

    const vehicles = await Vehicle.find(query)
      .populate('branchId', 'name')
      .populate('assignedDriver', 'firstName lastName phone');

    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get vehicle by ID
 * @route   GET /api/vehicles/:id
 * @access  Private
 */
const getVehicleById = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id)
      .populate('branchId', 'name')
      .populate('assignedDriver', 'firstName lastName phone');

    if (!vehicle) {
      return next(new ErrorResponse(`Vehicle not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: vehicle,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create vehicle
 * @route   POST /api/vehicles
 * @access  Private/Admin, Branch Manager
 */
const createVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.create(req.body);

    res.status(201).json({
      success: true,
      data: vehicle,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update vehicle
 * @route   PUT /api/vehicles/:id
 * @access  Private/Admin, Branch Manager
 */
const updateVehicle = async (req, res, next) => {
  try {
    let vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return next(new ErrorResponse(`Vehicle not found with id of ${req.params.id}`, 404));
    }

    vehicle = await Vehicle.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: vehicle,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete vehicle
 * @route   DELETE /api/vehicles/:id
 * @access  Private/Admin
 */
const deleteVehicle = async (req, res, next) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);

    if (!vehicle) {
      return next(new ErrorResponse(`Vehicle not found with id of ${req.params.id}`, 404));
    }

    await vehicle.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Vehicle deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get available vehicles
 * @route   GET /api/vehicles/available
 * @access  Private
 */
const getAvailableVehicles = async (req, res, next) => {
  try {
    const vehicles = await Vehicle.find({ status: 'available' });

    res.status(200).json({
      success: true,
      count: vehicles.length,
      data: vehicles,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getAvailableVehicles,
};
