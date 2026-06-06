const Animal = require('../models/Animal');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all animals
 * @route   GET /api/animals
 * @access  Private
 */
const getAllAnimals = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // Build filter object
    const filter = {};

    if (req.query.branchId) {
      filter.branchId = req.query.branchId;
    }

    if (req.query.breed) {
      filter.breed = { $regex: req.query.breed, $options: 'i' };
    }

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.gender) {
      filter.gender = req.query.gender;
    }

    if (req.query.species) {
      filter.species = req.query.species;
    }

    if (req.query.lactationStatus) {
      filter.lactationStatus = req.query.lactationStatus;
    }

    if (req.query.tagNumber) {
      filter.tagNumber = { $regex: req.query.tagNumber, $options: 'i' };
    }

    // Build sort
    let sort = '-createdAt';
    if (req.query.sort) {
      sort = req.query.sort.split(',').join(' ');
    }

    const total = await Animal.countDocuments(filter);
    const animals = await Animal.find(filter)
      .populate('branchId', 'name')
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
      count: animals.length,
      pagination,
      data: animals,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single animal by ID
 * @route   GET /api/animals/:id
 * @access  Private
 */
const getAnimalById = async (req, res, next) => {
  try {
    const animal = await Animal.findById(req.params.id).populate('branchId', 'name');

    if (!animal) {
      return next(new ErrorResponse(`Animal not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: animal,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all animals for a specific branch
 * @route   GET /api/animals/branch/:branchId
 * @access  Private
 */
const getAnimalsByBranch = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = { branchId: req.params.branchId };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    if (req.query.species) {
      filter.species = req.query.species;
    }

    const total = await Animal.countDocuments(filter);
    const animals = await Animal.find(filter)
      .populate('branchId', 'name')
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
      count: animals.length,
      pagination,
      data: animals,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create a new animal
 * @route   POST /api/animals
 * @access  Private/Admin, Branch Manager
 */
const createAnimal = async (req, res, next) => {
  try {
    const animal = await Animal.create(req.body);

    res.status(201).json({
      success: true,
      data: animal,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update an animal
 * @route   PUT /api/animals/:id
 * @access  Private/Admin, Branch Manager
 */
const updateAnimal = async (req, res, next) => {
  try {
    const animal = await Animal.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!animal) {
      return next(new ErrorResponse(`Animal not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: animal,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete an animal
 * @route   DELETE /api/animals/:id
 * @access  Private/Admin
 */
const deleteAnimal = async (req, res, next) => {
  try {
    const animal = await Animal.findById(req.params.id);

    if (!animal) {
      return next(new ErrorResponse(`Animal not found with id ${req.params.id}`, 404));
    }

    await animal.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllAnimals,
  getAnimalById,
  getAnimalsByBranch,
  createAnimal,
  updateAnimal,
  deleteAnimal,
};
