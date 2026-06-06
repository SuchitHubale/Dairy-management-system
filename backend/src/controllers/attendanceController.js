const Attendance = require('../models/Attendance');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all attendance records
 * @route   GET /api/attendance
 * @access  Private
 */
const getAllAttendance = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, employeeId, date, status } = req.query;
    const query = {};

    if (employeeId) query.employeeId = employeeId;
    if (status) query.status = status;
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      query.date = { $gte: startDate, $lte: endDate };
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const count = await Attendance.countDocuments(query);
    const records = await Attendance.find(query)
      .populate({
        path: 'employeeId',
        select: 'firstName lastName employeeId position',
      })
      .sort('-date')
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
      data: records,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get attendance record by ID
 * @route   GET /api/attendance/:id
 * @access  Private
 */
const getAttendanceById = async (req, res, next) => {
  try {
    const record = await Attendance.findById(req.params.id).populate('employeeId', 'firstName lastName employeeId');

    if (!record) {
      return next(new ErrorResponse(`Attendance record not found with id of ${req.params.id}`, 404));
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
 * @desc    Mark attendance (check-in)
 * @route   POST /api/attendance
 * @access  Private
 */
const markAttendance = async (req, res, next) => {
  try {
    const { employeeId, date, status, checkIn, notes } = req.body;

    // Check if record already exists for the employee on this date
    const today = new Date(date || Date.now());
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existingRecord = await Attendance.findOne({
      employeeId,
      date: { $gte: today, $lt: tomorrow },
    });

    if (existingRecord) {
      return next(new ErrorResponse('Attendance already marked for this employee today', 400));
    }

    const record = await Attendance.create({
      employeeId,
      date: date || Date.now(),
      status: status || 'present',
      checkIn: checkIn || Date.now(),
      notes,
    });

    res.status(201).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update attendance record (including manual adjustments)
 * @route   PUT /api/attendance/:id
 * @access  Private/Admin, Branch Manager
 */
const updateAttendance = async (req, res, next) => {
  try {
    let record = await Attendance.findById(req.params.id);

    if (!record) {
      return next(new ErrorResponse(`Attendance record not found with id of ${req.params.id}`, 404));
    }

    record = await Attendance.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // Run schema pre-save to recalculate hoursWorked if checkIn/checkOut changed
    await record.save();

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Mark check-out
 * @route   PUT /api/attendance/:id/checkout
 * @access  Private
 */
const markCheckOut = async (req, res, next) => {
  try {
    const record = await Attendance.findById(req.params.id);

    if (!record) {
      return next(new ErrorResponse(`Attendance record not found with id of ${req.params.id}`, 404));
    }

    if (record.checkOut) {
      return next(new ErrorResponse('Check-out already marked for this record', 400));
    }

    record.checkOut = req.body.checkOut || Date.now();
    await record.save(); // pre-save hook calculates hoursWorked

    res.status(200).json({
      success: true,
      data: record,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get attendance by employee ID
 * @route   GET /api/attendance/employee/:employeeId
 * @access  Private
 */
const getAttendanceByEmployee = async (req, res, next) => {
  try {
    const records = await Attendance.find({ employeeId: req.params.employeeId }).sort('-date');

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get attendance by specific date
 * @route   GET /api/attendance/date/:date
 * @access  Private
 */
const getAttendanceByDate = async (req, res, next) => {
  try {
    const targetDate = new Date(req.params.date);
    targetDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const records = await Attendance.find({
      date: { $gte: targetDate, $lt: nextDay },
    }).populate('employeeId', 'firstName lastName employeeId position');

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllAttendance,
  getAttendanceById,
  markAttendance,
  updateAttendance,
  markCheckOut,
  getAttendanceByEmployee,
  getAttendanceByDate,
};
