const MilkCollection = require('../models/MilkCollection');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all milk collection records
 * @route   GET /api/milk-collections
 * @access  Private
 */
const getAllCollections = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, farmerId, branchId, session, date } = req.query;
    const query = {};

    if (farmerId) query.farmerId = farmerId;
    if (branchId) query.branchId = branchId;
    if (session) query.session = session;
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.collectionDate = { $gte: startDate, $lte: endDate };
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const count = await MilkCollection.countDocuments(query);
    const collections = await MilkCollection.find(query)
      .populate('farmerId', 'name farmerId phone')
      .populate('branchId', 'name')
      .populate('collectedBy', 'name')
      .sort('-collectionDate')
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
      data: collections,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get milk collection record by ID
 * @route   GET /api/milk-collections/:id
 * @access  Private
 */
const getCollectionById = async (req, res, next) => {
  try {
    const collection = await MilkCollection.findById(req.params.id)
      .populate('farmerId', 'name farmerId phone')
      .populate('branchId', 'name')
      .populate('collectedBy', 'name');

    if (!collection) {
      return next(new ErrorResponse(`Collection record not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: collection,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create milk collection record
 * @route   POST /api/milk-collections
 * @access  Private/Admin, Branch Manager, Employee
 */
const createCollection = async (req, res, next) => {
  try {
    // Add collectedBy user
    req.body.collectedBy = req.user.id;

    const collection = await MilkCollection.create(req.body);

    res.status(201).json({
      success: true,
      data: collection,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update milk collection record
 * @route   PUT /api/milk-collections/:id
 * @access  Private/Admin, Branch Manager
 */
const updateCollection = async (req, res, next) => {
  try {
    let collection = await MilkCollection.findById(req.params.id);

    if (!collection) {
      return next(new ErrorResponse(`Collection record not found with id of ${req.params.id}`, 404));
    }

    collection = await MilkCollection.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    await collection.save(); // triggers pre-save hooks to recalculate totals

    res.status(200).json({
      success: true,
      data: collection,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete milk collection record
 * @route   DELETE /api/milk-collections/:id
 * @access  Private/Admin
 */
const deleteCollection = async (req, res, next) => {
  try {
    const collection = await MilkCollection.findById(req.params.id);

    if (!collection) {
      return next(new ErrorResponse(`Collection record not found with id of ${req.params.id}`, 404));
    }

    await collection.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Collection record deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get collections for specific farmer
 * @route   GET /api/milk-collections/farmer/:farmerId
 * @access  Private
 */
const getCollectionsByFarmer = async (req, res, next) => {
  try {
    const collections = await MilkCollection.find({ farmerId: req.params.farmerId }).sort('-collectionDate');

    res.status(200).json({
      success: true,
      count: collections.length,
      data: collections,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get collections by specific date
 * @route   GET /api/milk-collections/date/:date
 * @access  Private
 */
const getCollectionsByDate = async (req, res, next) => {
  try {
    const targetDate = new Date(req.params.date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const collections = await MilkCollection.find({
      collectionDate: { $gte: targetDate, $lt: nextDay },
    })
      .populate('farmerId', 'name farmerId')
      .populate('collectedBy', 'name');

    res.status(200).json({
      success: true,
      count: collections.length,
      data: collections,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get daily summary
 * @route   GET /api/milk-collections/summary/daily
 * @access  Private
 */
const getDailySummary = async (req, res, next) => {
  try {
    const dateStr = req.query.date || new Date().toISOString().split('T')[0];
    const targetDate = new Date(dateStr);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const query = {
      collectionDate: { $gte: targetDate, $lt: nextDay },
    };
    if (req.query.branchId) query.branchId = req.query.branchId;

    const summary = await MilkCollection.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalLiters: { $sum: '$quantityLiters' },
          totalAmount: { $sum: '$totalAmount' },
          avgFat: { $avg: '$fatPercentage' },
          avgSnf: { $avg: '$snfPercentage' },
          count: { $sum: 1 },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: summary[0] || {
        totalLiters: 0,
        totalAmount: 0,
        avgFat: 0,
        avgSnf: 0,
        count: 0,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllCollections,
  getCollectionById,
  createCollection,
  updateCollection,
  deleteCollection,
  getCollectionsByFarmer,
  getCollectionsByDate,
  getDailySummary,
};
