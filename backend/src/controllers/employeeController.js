const Employee = require('../models/Employee');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all employees
 * @route   GET /api/employees
 * @access  Private
 */
const getAllEmployees = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sort, branchId, status, department, position, search } = req.query;
    const query = {};

    if (branchId) query.branchId = branchId;
    if (status) query.status = status;
    if (department) query.department = department;
    if (position) query.position = position;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
      ];
    }

    const options = {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      sort: sort || '-createdAt',
    };

    const count = await Employee.countDocuments(query);
    const employees = await Employee.find(query)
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
      data: employees,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get employee by ID
 * @route   GET /api/employees/:id
 * @access  Private
 */
const getEmployeeById = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id)
      .populate('userId', 'name email role')
      .populate('branchId', 'name');

    if (!employee) {
      return next(new ErrorResponse(`Employee not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create new employee
 * @route   POST /api/employees
 * @access  Private/Admin, Branch Manager
 */
const createEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.create(req.body);

    res.status(201).json({
      success: true,
      data: employee,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update employee
 * @route   PUT /api/employees/:id
 * @access  Private/Admin, Branch Manager
 */
const updateEmployee = async (req, res, next) => {
  try {
    let employee = await Employee.findById(req.params.id);

    if (!employee) {
      return next(new ErrorResponse(`Employee not found with id of ${req.params.id}`, 404));
    }

    employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: employee,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete employee (soft delete via status update)
 * @route   DELETE /api/employees/:id
 * @access  Private/Admin
 */
const deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);

    if (!employee) {
      return next(new ErrorResponse(`Employee not found with id of ${req.params.id}`, 404));
    }

    employee.status = 'terminated';
    await employee.save();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Employee marked as terminated',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get employees by branch
 * @route   GET /api/employees/branch/:branchId
 * @access  Private
 */
const getEmployeesByBranch = async (req, res, next) => {
  try {
    const employees = await Employee.find({ branchId: req.params.branchId, status: 'active' });

    res.status(200).json({
      success: true,
      count: employees.length,
      data: employees,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeesByBranch,
};
