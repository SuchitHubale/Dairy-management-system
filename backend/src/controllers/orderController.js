const Order = require('../models/Order');
const Product = require('../models/Product');
const Customer = require('../models/Customer');
const Invoice = require('../models/Invoice');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all orders
 * @route   GET /api/orders
 * @access  Private
 */
const getAllOrders = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, customerId } = req.query;
    const query = {};

    if (status) query.status = status;
    if (customerId) query.customerId = customerId;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const count = await Order.countDocuments(query);
    const orders = await Order.find(query)
      .populate('customerId', 'name phone email')
      .populate('items.product', 'name category unit')
      .populate('createdBy', 'name')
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
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get order by ID
 * @route   GET /api/orders/:id
 * @access  Private
 */
const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customerId', 'name phone email address')
      .populate('items.product', 'name category unit sellingPrice')
      .populate('createdBy', 'name');

    if (!order) {
      return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create new order
 * @route   POST /api/orders
 * @access  Private
 */
const createOrder = async (req, res, next) => {
  try {
    const { customerId, items, discount = 0, paymentMethod, notes } = req.body;

    // Check if customer exists
    const customer = await Customer.findById(customerId);
    if (!customer) {
      return next(new ErrorResponse('Customer not found', 404));
    }

    // Process items and check stock
    const processedItems = [];
    let calculatedTotal = 0;

    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        return next(new ErrorResponse(`Product not found: ${item.product}`, 404));
      }

      if (!product.isActive) {
        return next(new ErrorResponse(`Product ${product.name} is no longer active`, 400));
      }

      if (product.stock < item.quantity) {
        return next(new ErrorResponse(`Insufficient stock for product ${product.name}. Available: ${product.stock}`, 400));
      }

      // Deduct stock
      product.stock -= item.quantity;
      await product.save();

      const unitPrice = product.sellingPrice;
      const totalPrice = unitPrice * item.quantity;

      processedItems.push({
        product: product._id,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
      });

      calculatedTotal += totalPrice;
    }

    const netAmount = Math.max(0, calculatedTotal - discount);

    // Create the order
    const order = new Order({
      customerId,
      items: processedItems,
      totalAmount: calculatedTotal,
      discount,
      netAmount,
      paymentMethod,
      notes,
      createdBy: req.user.id,
    });

    await order.save(); // triggers preorder hook to calculate ORD number and netAmount

    // Update customer statistics
    customer.totalOrders += 1;
    customer.totalSpent += netAmount;
    await customer.save();

    // Generate Invoice automatically
    const invoiceItems = [];
    for (const item of processedItems) {
      const product = await Product.findById(item.product);
      invoiceItems.push({
        productName: product ? product.name : 'Unknown Product',
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      });
    }

    await Invoice.create({
      orderId: order._id,
      customerId,
      items: invoiceItems,
      subtotal: netAmount,
      tax: 0,
      totalAmount: netAmount,
      status: 'sent',
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    });

    res.status(201).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update order details (general info)
 * @route   PUT /api/orders/:id
 * @access  Private/Admin, Branch Manager
 */
const updateOrder = async (req, res, next) => {
  try {
    let order = await Order.findById(req.params.id);

    if (!order) {
      return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404));
    }

    if (order.status === 'delivered' || order.status === 'cancelled') {
      return next(new ErrorResponse('Completed or cancelled orders cannot be updated', 400));
    }

    order = await Order.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update order status (with stock re-credit on cancel)
 * @route   PUT /api/orders/:id/status
 * @access  Private/Admin, Branch Manager, Employee
 */
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404));
    }

    if (order.status === 'delivered') {
      return next(new ErrorResponse('Order is already delivered', 400));
    }

    if (order.status === 'cancelled') {
      return next(new ErrorResponse('Order is already cancelled', 400));
    }

    // If cancelling, re-credit stocks
    if (status === 'cancelled') {
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }

      // Decrement customer spent
      const customer = await Customer.findById(order.customerId);
      if (customer) {
        customer.totalSpent = Math.max(0, customer.totalSpent - order.netAmount);
        await customer.save();
      }

      // Cancel invoice as well
      const invoice = await Invoice.findOne({ orderId: order._id });
      if (invoice) {
        invoice.status = 'cancelled';
        await invoice.save();
      }
    }

    order.status = status;
    if (status === 'delivered') {
      order.paymentStatus = 'paid';
      // Mark invoice as paid
      const invoice = await Invoice.findOne({ orderId: order._id });
      if (invoice) {
        invoice.status = 'paid';
        invoice.paidDate = new Date();
        await invoice.save();
      }
    }

    await order.save();

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete order
 * @route   DELETE /api/orders/:id
 * @access  Private/Admin
 */
const deleteOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return next(new ErrorResponse(`Order not found with id of ${req.params.id}`, 404));
    }

    if (order.status !== 'cancelled' && order.status !== 'pending') {
      return next(new ErrorResponse('Only pending or cancelled orders can be deleted', 400));
    }

    // If order was pending and deleted, re-credit stock
    if (order.status === 'pending') {
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (product) {
          product.stock += item.quantity;
          await product.save();
        }
      }

      const customer = await Customer.findById(order.customerId);
      if (customer) {
        customer.totalOrders = Math.max(0, customer.totalOrders - 1);
        customer.totalSpent = Math.max(0, customer.totalSpent - order.netAmount);
        await customer.save();
      }
    }

    await order.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Order deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get orders for specific customer
 * @route   GET /api/orders/customer/:customerId
 * @access  Private
 */
const getOrdersByCustomer = async (req, res, next) => {
  try {
    const orders = await Order.find({ customerId: req.params.customerId }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get orders by status
 * @route   GET /api/orders/status/:status
 * @access  Private
 */
const getOrdersByStatus = async (req, res, next) => {
  try {
    const orders = await Order.find({ status: req.params.status }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  updateOrderStatus,
  deleteOrder,
  getOrdersByCustomer,
  getOrdersByStatus,
};
