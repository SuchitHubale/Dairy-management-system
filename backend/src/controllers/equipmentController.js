const Equipment = require('../models/Equipment');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all equipment
 * @route   GET /api/equipment
 * @access  Private
 */
const getAllEquipment = async (req, res, next) => {
  try {
    const { branchId, status } = req.query;
    const query = {};

    if (branchId) query.branchId = branchId;
    if (status) query.status = status;

    const equipment = await Equipment.find(query).populate('branchId', 'name');

    res.status(200).json({
      success: true,
      count: equipment.length,
      data: equipment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get equipment by ID
 * @route   GET /api/equipment/:id
 * @access  Private
 */
const getEquipmentById = async (req, res, next) => {
  try {
    const equipment = await Equipment.findById(req.params.id).populate('branchId', 'name');

    if (!equipment) {
      return next(new ErrorResponse(`Equipment not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: equipment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create equipment record
 * @route   POST /api/equipment
 * @access  Private/Admin, Branch Manager
 */
const createEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.create(req.body);

    res.status(201).json({
      success: true,
      data: equipment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update equipment details
 * @route   PUT /api/equipment/:id
 * @access  Private/Admin, Branch Manager
 */
const updateEquipment = async (req, res, next) => {
  try {
    let equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return next(new ErrorResponse(`Equipment not found with id of ${req.params.id}`, 404));
    }

    equipment = await Equipment.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: equipment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete equipment record
 * @route   DELETE /api/equipment/:id
 * @access  Private/Admin
 */
const deleteEquipment = async (req, res, next) => {
  try {
    const equipment = await Equipment.findById(req.params.id);

    if (!equipment) {
      return next(new ErrorResponse(`Equipment not found with id of ${req.params.id}`, 404));
    }

    await equipment.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Equipment record deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get equipment by branch ID
 * @route   GET /api/equipment/branch/:branchId
 * @access  Private
 */
const getEquipmentByBranch = async (req, res, next) => {
  try {
    const equipment = await Equipment.find({ branchId: req.params.branchId });

    res.status(200).json({
      success: true,
      count: equipment.length,
      data: equipment,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get maintenance due equipment
 * @route   GET /api/equipment/maintenance-due
 * @access  Private
 */
const getMaintenanceDue = async (req, res, next) => {
  try {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 15); // due within next 15 days

    const equipment = await Equipment.find({
      nextMaintenanceDate: { $lte: futureDate },
      status: { $ne: 'retired' },
    }).populate('branchId', 'name');

    res.status(200).json({
      success: true,
      count: equipment.length,
      data: equipment,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  getEquipmentByBranch,
  getMaintenanceDue,
};
