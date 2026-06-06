const Farm = require('../models/Farm');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all farms
 * @route   GET /api/farms
 * @access  Private
 */
const getAllFarms = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    if (req.query.isActive !== undefined) {
      filter.isActive = req.query.isActive === 'true';
    }

    if (req.query.name) {
      filter.name = { $regex: req.query.name, $options: 'i' };
    }

    if (req.query.owner) {
      filter.owner = req.query.owner;
    }

    // Build sort
    let sort = '-createdAt';
    if (req.query.sort) {
      sort = req.query.sort.split(',').join(' ');
    }

    const total = await Farm.countDocuments(filter);
    const farms = await Farm.find(filter)
      .populate('owner', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(limit);

    // Pagination result
    const pagination = {
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      total,
    };

    res.status(200).json({
      success: true,
      count: farms.length,
      pagination,
      data: farms,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single farm by ID
 * @route   GET /api/farms/:id
 * @access  Private
 */
const getFarmById = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id).populate('owner', 'name email');

    if (!farm) {
      return next(new ErrorResponse(`Farm not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: farm,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create a new farm
 * @route   POST /api/farms
 * @access  Private/Admin
 */
const createFarm = async (req, res, next) => {
  try {
    // Set owner to the logged-in user
    req.body.owner = req.user.id;

    const farm = await Farm.create(req.body);

    res.status(201).json({
      success: true,
      data: farm,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update a farm
 * @route   PUT /api/farms/:id
 * @access  Private/Admin, Branch Manager
 */
const updateFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!farm) {
      return next(new ErrorResponse(`Farm not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: farm,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a farm (soft delete)
 * @route   DELETE /api/farms/:id
 * @access  Private/Admin
 */
const deleteFarm = async (req, res, next) => {
  try {
    const farm = await Farm.findById(req.params.id);

    if (!farm) {
      return next(new ErrorResponse(`Farm not found with id ${req.params.id}`, 404));
    }

    // Soft delete — set isActive to false
    farm.isActive = false;
    await farm.save();

    res.status(200).json({
      success: true,
      data: farm,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllFarms,
  getFarmById,
  createFarm,
  updateFarm,
  deleteFarm,
};
