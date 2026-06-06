const Vaccination = require('../models/Vaccination');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all vaccinations
 * @route   GET /api/animals/vaccinations
 * @access  Private
 */
const getAllVaccinations = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = {};

    if (req.query.animalId) {
      filter.animalId = req.query.animalId;
    }

    if (req.query.vaccineName) {
      filter.vaccineName = { $regex: req.query.vaccineName, $options: 'i' };
    }

    let sort = '-dateAdministered';
    if (req.query.sort) {
      sort = req.query.sort.split(',').join(' ');
    }

    const total = await Vaccination.countDocuments(filter);
    const vaccinations = await Vaccination.find(filter)
      .populate('animalId', 'tagNumber breed species')
      .populate('administeredBy', 'name email')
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
      count: vaccinations.length,
      pagination,
      data: vaccinations,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get single vaccination by ID
 * @route   GET /api/animals/vaccinations/:id
 * @access  Private
 */
const getVaccinationById = async (req, res, next) => {
  try {
    const vaccination = await Vaccination.findById(req.params.id)
      .populate('animalId', 'tagNumber breed species')
      .populate('administeredBy', 'name email');

    if (!vaccination) {
      return next(new ErrorResponse(`Vaccination not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: vaccination,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get all vaccinations for a specific animal
 * @route   GET /api/animals/vaccinations/animal/:animalId
 * @access  Private
 */
const getVaccinationsByAnimal = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const filter = { animalId: req.params.animalId };

    const total = await Vaccination.countDocuments(filter);
    const vaccinations = await Vaccination.find(filter)
      .populate('animalId', 'tagNumber breed species')
      .populate('administeredBy', 'name email')
      .sort('-dateAdministered')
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
      count: vaccinations.length,
      pagination,
      data: vaccinations,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get upcoming vaccinations (next 30 days)
 * @route   GET /api/animals/vaccinations/upcoming
 * @access  Private
 */
const getUpcomingVaccinations = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const today = new Date();
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

    const filter = {
      nextDueDate: {
        $gte: today,
        $lte: thirtyDaysFromNow,
      },
    };

    const total = await Vaccination.countDocuments(filter);
    const vaccinations = await Vaccination.find(filter)
      .populate('animalId', 'tagNumber breed species')
      .populate('administeredBy', 'name email')
      .sort('nextDueDate')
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
      count: vaccinations.length,
      pagination,
      data: vaccinations,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create a new vaccination record
 * @route   POST /api/animals/vaccinations
 * @access  Private/Admin, Branch Manager
 */
const createVaccination = async (req, res, next) => {
  try {
    // Default administeredBy to current user if not specified
    if (!req.body.administeredBy) {
      req.body.administeredBy = req.user.id;
    }

    const vaccination = await Vaccination.create(req.body);

    res.status(201).json({
      success: true,
      data: vaccination,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update a vaccination record
 * @route   PUT /api/animals/vaccinations/:id
 * @access  Private/Admin, Branch Manager
 */
const updateVaccination = async (req, res, next) => {
  try {
    const vaccination = await Vaccination.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!vaccination) {
      return next(new ErrorResponse(`Vaccination not found with id ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: vaccination,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete a vaccination record
 * @route   DELETE /api/animals/vaccinations/:id
 * @access  Private/Admin
 */
const deleteVaccination = async (req, res, next) => {
  try {
    const vaccination = await Vaccination.findById(req.params.id);

    if (!vaccination) {
      return next(new ErrorResponse(`Vaccination not found with id ${req.params.id}`, 404));
    }

    await vaccination.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllVaccinations,
  getVaccinationById,
  getVaccinationsByAnimal,
  getUpcomingVaccinations,
  createVaccination,
  updateVaccination,
  deleteVaccination,
};
