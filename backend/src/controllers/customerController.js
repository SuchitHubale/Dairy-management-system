const Customer = require('../models/Customer');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all customers
 * @route   GET /api/customers
 * @access  Private
 */
const getAllCustomers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, customerType, isActive, search } = req.query;
    const query = {};

    if (customerType) query.customerType = customerType;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const count = await Customer.countDocuments(query);
    const customers = await Customer.find(query)
      .populate('userId', 'name email role')
      .sort('name')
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
      data: customers,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get customer by ID
 * @route   GET /api/customers/:id
 * @access  Private
 */
const getCustomerById = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id).populate('userId', 'name email role');

    if (!customer) {
      return next(new ErrorResponse(`Customer not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create customer
 * @route   POST /api/customers
 * @access  Private
 */
const createCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.create(req.body);

    res.status(201).json({
      success: true,
      data: customer,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update customer
 * @route   PUT /api/customers/:id
 * @access  Private
 */
const updateCustomer = async (req, res, next) => {
  try {
    let customer = await Customer.findById(req.params.id);

    if (!customer) {
      return next(new ErrorResponse(`Customer not found with id of ${req.params.id}`, 404));
    }

    customer = await Customer.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete customer (soft delete via isActive toggle)
 * @route   DELETE /api/customers/:id
 * @access  Private/Admin
 */
const deleteCustomer = async (req, res, next) => {
  try {
    const customer = await Customer.findById(req.params.id);

    if (!customer) {
      return next(new ErrorResponse(`Customer not found with id of ${req.params.id}`, 404));
    }

    customer.isActive = false;
    await customer.save();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Customer marked as inactive',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
};
