const Branch = require('../models/Branch');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all branches
 * @route   GET /api/branches
 * @access  Private
 */
const getAllBranches = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    if (req.query.farmId) {
      filter.farmId = req.query.farmId;
    }

    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }

    if (req.query.name) {
      filter.name = { $regex: req.query.name, $options: 'i' };
    }

    // Build sort
    let sort = '-createdAt';
    if (req.query.sort) {
      sort = req.query.sort.split(',').join(' ');
    }

    const total = await Branch.countDocuments(filter);
    const branches = await Branch.find(filter)
      .populate('farmId', 'name')
      .populate('managerId', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    const pagination = {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      total,
    };

    res.status(200).json({
      success: true,
      count: branches.length,
      pagination,
      data: branches,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single branch by ID
 * @route   GET /api/branches/:id
 * @access  Private
 */
const getBranchById = async (req, res, next) => {
  try {
    const branch = await Branch.findById(req.params.id)
      .populate('farmId', 'name')
      .populate('managerId', 'name email');

    if (!branch) {
      return next(new ErrorResponse(`Branch not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: branch,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all branches for a specific farm
 * @route   GET /api/branches/farm/:farmId
 * @access  Private
 */
const getBranchesByFarm = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = { farmId: req.params.farmId };

    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }

    const total = await Branch.countDocuments(filter);
    const branches = await Branch.find(filter)
      .populate('farmId', 'name')
      .populate('managerId', 'name email')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit);

    const pagination = {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      total,
    };

    res.status(200).json({
      success: true,
      count: branches.length,
      pagination,
      data: branches,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create a new branch
 * @route   POST /api/branches
 * @access  Private/Admin
 */
const createBranch = async (req, res, next) => {
  try {
    const branch = await Branch.create(req.body);

    res.status(201).json({
      success: true,
      data: branch,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update a branch
 * @route   PUT /api/branches/:id
 * @access  Private/Admin, Branch Manager
 */
const updateBranch = async (req, res, next) => {
  try {
    const branch = await Branch.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!branch) {
      return next(new ErrorResponse(`Branch not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: branch,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a branch (soft delete)
 * @route   DELETE /api/branches/:id
 * @access  Private/Admin
 */
const deleteBranch = async (req, res, next) => {
  try {
    const branch = await Branch.findById(req.params.id);

    if (!branch) {
      return next(new ErrorResponse(`Branch not found with id ${req.params.id}`, 404));
    }

    branch.isActive = false;
    await branch.save();

    res.status(200).json({
      success: true,
      data: branch,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllBranches,
  getBranchById,
  getBranchesByFarm,
  createBranch,
  updateBranch,
  deleteBranch,
};
