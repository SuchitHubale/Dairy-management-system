const Farmer = require('../models/Farmer');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all farmers
 * @route   GET /api/farmers
 * @access  Private
 */
const getAllFarmers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort, branchId, status, search } = req.query;
    const query = {};

    if (branchId) query.branchId = branchId;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { farmerId: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const options = {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      sort: sort || '-createdAt',
    };

    const count = await Farmer.countDocuments(query);
    const farmers = await Farmer.find(query)
      .populate('userId', 'name email role')
      .populate('branchId', 'name')
      .sort(options.sort)
      .skip((options.page - 1) * options.limit)
      .limit(options.limit);

    res.status(200).json({
      success: true,
      count,
      pagination: {
        page: options.page,
        limit: options.limit,
        totalPages: Math.ceil(count / options.limit),
      },
      data: farmers,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get farmer by ID
 * @route   GET /api/farmers/:id
 * @access  Private
 */
const getFarmerById = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.params.id)
      .populate('userId', 'name email role')
      .populate('branchId', 'name');

    if (!farmer) {
      return next(new ErrorResponse(`Farmer not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: farmer,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create new farmer
 * @route   POST /api/farmers
 * @access  Private/Admin, Branch Manager
 */
const createFarmer = async (req, res, next) => {
  try {
    const farmer = await Farmer.create(req.body);

    res.status(201).json({
      success: true,
      data: farmer,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update farmer details
 * @route   PUT /api/farmers/:id
 * @access  Private/Admin, Branch Manager
 */
const updateFarmer = async (req, res, next) => {
  try {
    let farmer = await Farmer.findById(req.params.id);

    if (!farmer) {
      return next(new ErrorResponse(`Farmer not found with id of ${req.params.id}`, 404));
    }

    farmer = await Farmer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: farmer,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete farmer (mark as inactive or delete)
 * @route   DELETE /api/farmers/:id
 * @access  Private/Admin
 */
const deleteFarmer = async (req, res, next) => {
  try {
    const farmer = await Farmer.findById(req.params.id);

    if (!farmer) {
      return next(new ErrorResponse(`Farmer not found with id of ${req.params.id}`, 404));
    }

    farmer.status = 'inactive';
    await farmer.save();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Farmer status set to inactive',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get farmers by branch ID
 * @route   GET /api/farmers/branch/:branchId
 * @access  Private
 */
const getFarmersByBranch = async (req, res, next) => {
  try {
    const farmers = await Farmer.find({ branchId: req.params.branchId, status: 'active' });

    res.status(200).json({
      success: true,
      count: farmers.length,
      data: farmers,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllFarmers,
  getFarmerById,
  createFarmer,
  updateFarmer,
  deleteFarmer,
  getFarmersByBranch,
};
