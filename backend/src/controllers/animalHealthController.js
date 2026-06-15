const AnimalHealthRecord = require('../models/AnimalHealthRecord');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all health records
 * @route   GET /api/animals/health-records
 * @access  Private
 */
const getAllHealthRecords = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.animalId) {
      filter.animalId = req.query.animalId;
    }

    if (req.query.condition) {
      filter.condition = { $regex: req.query.condition, $options: 'i' };
    }

    if (req.query.veterinarian) {
      filter.veterinarian = { $regex: req.query.veterinarian, $options: 'i' };
    }

    let sort = '-recordDate';
    if (req.query.sort) {
      sort = req.query.sort.split(',').join(' ');
    }

    const total = await AnimalHealthRecord.countDocuments(filter);
    const records = await AnimalHealthRecord.find(filter)
      .populate('animalId', 'tagNumber breed species')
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
      count: records.length,
      pagination,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single health record by ID
 * @route   GET /api/animals/health-records/:id
 * @access  Private
 */
const getHealthRecordById = async (req, res, next) => {
  try {
    const record = await AnimalHealthRecord.findById(req.params.id)
      .populate('animalId', 'tagNumber breed species');

    if (!record) {
      return next(new ErrorResponse(`Health record not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all health records for a specific animal
 * @route   GET /api/animals/health-records/animal/:animalId
 * @access  Private
 */
const getHealthRecordsByAnimal = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = { animalId: req.params.animalId };

    const total = await AnimalHealthRecord.countDocuments(filter);
    const records = await AnimalHealthRecord.find(filter)
      .populate('animalId', 'tagNumber breed species')
      .sort('-recordDate')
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
      count: records.length,
      pagination,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create a new health record
 * @route   POST /api/animals/health-records
 * @access  Private/Admin, Branch Manager
 */
const createHealthRecord = async (req, res, next) => {
  try {
    const record = await AnimalHealthRecord.create(req.body);

    res.status(201).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update a health record
 * @route   PUT /api/animals/health-records/:id
 * @access  Private/Admin, Branch Manager
 */
const updateHealthRecord = async (req, res, next) => {
  try {
    const record = await AnimalHealthRecord.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!record) {
      return next(new ErrorResponse(`Health record not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a health record
 * @route   DELETE /api/animals/health-records/:id
 * @access  Private/Admin
 */
const deleteHealthRecord = async (req, res, next) => {
  try {
    const record = await AnimalHealthRecord.findById(req.params.id);

    if (!record) {
      return next(new ErrorResponse(`Health record not found with id ${req.params.id}`, 404));
    }

    await record.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllHealthRecords,
  getHealthRecordById,
  getHealthRecordsByAnimal,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
};
