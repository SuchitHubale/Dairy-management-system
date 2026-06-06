const Invoice = require('../models/Invoice');
const Order = require('../models/Order');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all invoices
 * @route   GET /api/invoices
 * @access  Private
 */
const getAllInvoices = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, customerId } = req.query;
    const query = {};

    if (status) query.status = status;
    if (customerId) query.customerId = customerId;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const count = await Invoice.countDocuments(query);
    const invoices = await Invoice.find(query)
      .populate('customerId', 'name phone email')
      .populate('orderId', 'orderNumber status')
      .sort('-createdAt')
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
      data: invoices,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get invoice by ID
 * @route   GET /api/invoices/:id
 * @access  Private
 */
const getInvoiceById = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('customerId', 'name phone email address')
      .populate('orderId', 'orderNumber status orderDate paymentMethod');

    if (!invoice) {
      return next(new ErrorResponse(`Invoice not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create invoice (manual fallback)
 * @route   POST /api/invoices
 * @access  Private/Admin, Branch Manager
 */
const createInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.create(req.body);

    res.status(201).json({
      success: true,
      data: invoice,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update invoice
 * @route   PUT /api/invoices/:id
 * @access  Private/Admin, Branch Manager
 */
const updateInvoice = async (req, res, next) => {
  try {
    let invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return next(new ErrorResponse(`Invoice not found with id of ${req.params.id}`, 404));
    }

    invoice = await Invoice.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: invoice,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete invoice
 * @route   DELETE /api/invoices/:id
 * @access  Private/Admin
 */
const deleteInvoice = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return next(new ErrorResponse(`Invoice not found with id of ${req.params.id}`, 404));
    }

    await invoice.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Invoice deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Mark invoice as paid
 * @route   PUT /api/invoices/:id/pay
 * @access  Private/Admin, Branch Manager
 */
const markAsPaid = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);

    if (!invoice) {
      return next(new ErrorResponse(`Invoice not found with id of ${req.params.id}`, 404));
    }

    invoice.status = 'paid';
    invoice.paidDate = new Date();
    await invoice.save();

    // Sync order payment status
    const order = await Order.findById(invoice.orderId);
    if (order) {
      order.paymentStatus = 'paid';
      await order.save();
    }

    res.status(200).json({
      success: true,
      message: 'Invoice marked as paid and order updated',
      data: invoice,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get invoices for specific customer
 * @route   GET /api/invoices/customer/:customerId
 * @access  Private
 */
const getInvoicesByCustomer = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ customerId: req.params.customerId }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: invoices.length,
      data: invoices,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get invoices for specific order
 * @route   GET /api/invoices/order/:orderId
 * @access  Private
 */
const getInvoicesByOrder = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ orderId: req.params.orderId }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: invoices.length,
      data: invoices,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  markAsPaid,
  getInvoicesByCustomer,
  getInvoicesByOrder,
};
