const Delivery = require('../models/Delivery');
const Order = require('../models/Order');
const ErrorResponse = require('../utils/errorResponse');

/**
 * @desc    Get all deliveries
 * @route   GET /api/deliveries
 * @access  Private
 */
const getAllDeliveries = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status, driverId } = req.query;
    const query = {};

    if (status) query.status = status;
    if (driverId) query.driverId = driverId;

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);

    const count = await Delivery.countDocuments(query);
    const deliveries = await Delivery.find(query)
      .populate('customerId', 'name phone email address')
      .populate('orderId', 'orderNumber status')
      .populate('driverId', 'firstName lastName phone')
      .populate('vehicleId', 'registrationNumber type')
      .sort('-scheduledDate')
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
      data: deliveries,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get delivery by ID
 * @route   GET /api/deliveries/:id
 * @access  Private
 */
const getDeliveryById = async (req, res, next) => {
  try {
    const delivery = await Delivery.findById(req.params.id)
      .populate('customerId', 'name phone email address')
      .populate('orderId', 'orderNumber status items totalAmount')
      .populate('driverId', 'firstName lastName phone')
      .populate('vehicleId', 'registrationNumber type capacity');

    if (!delivery) {
      return next(new ErrorResponse(`Delivery not found with id of ${req.params.id}`, 404));
    }

    res.status(200).json({
      success: true,
      data: delivery,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Create delivery
 * @route   POST /api/deliveries
 * @access  Private/Admin, Branch Manager
 */
const createDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.create(req.body);

    res.status(201).json({
      success: true,
      data: delivery,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update delivery details
 * @route   PUT /api/deliveries/:id
 * @access  Private/Admin, Branch Manager
 */
const updateDelivery = async (req, res, next) => {
  try {
    let delivery = await Delivery.findById(req.params.id);

    if (!delivery) {
      return next(new ErrorResponse(`Delivery not found with id of ${req.params.id}`, 404));
    }

    delivery = await Delivery.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      success: true,
      data: delivery,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Update delivery status (with order sync)
 * @route   PUT /api/deliveries/:id/status
 * @access  Private/Admin, Branch Manager, Employee
 */
const updateDeliveryStatus = async (req, res, next) => {
  try {
    const { status, notes, proofOfDelivery } = req.body;
    const delivery = await Delivery.findById(req.params.id);

    if (!delivery) {
      return next(new ErrorResponse(`Delivery not found with id of ${req.params.id}`, 404));
    }

    delivery.status = status;
    if (notes) delivery.notes = notes;
    if (proofOfDelivery) delivery.proofOfDelivery = proofOfDelivery;

    if (status === 'delivered') {
      delivery.deliveredDate = new Date();

      // Sync Order status
      const order = await Order.findById(delivery.orderId);
      if (order) {
        order.status = 'delivered';
        order.paymentStatus = 'paid';
        await order.save();
      }
    }

    await delivery.save();

    res.status(200).json({
      success: true,
      data: delivery,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Delete delivery
 * @route   DELETE /api/deliveries/:id
 * @access  Private/Admin
 */
const deleteDelivery = async (req, res, next) => {
  try {
    const delivery = await Delivery.findById(req.params.id);

    if (!delivery) {
      return next(new ErrorResponse(`Delivery not found with id of ${req.params.id}`, 404));
    }

    await delivery.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Delivery deleted successfully',
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get deliveries for specific order
 * @route   GET /api/deliveries/order/:orderId
 * @access  Private
 */
const getDeliveriesByOrder = async (req, res, next) => {
  try {
    const deliveries = await Delivery.find({ orderId: req.params.orderId }).sort('-createdAt');

    res.status(200).json({
      success: true,
      count: deliveries.length,
      data: deliveries,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get deliveries assigned to driver
 * @route   GET /api/deliveries/driver/:driverId
 * @access  Private
 */
const getDeliveriesByDriver = async (req, res, next) => {
  try {
    const deliveries = await Delivery.find({ driverId: req.params.driverId }).sort('-scheduledDate');

    res.status(200).json({
      success: true,
      count: deliveries.length,
      data: deliveries,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get pending deliveries
 * @route   GET /api/deliveries/pending
 * @access  Private
 */
const getPendingDeliveries = async (req, res, next) => {
  try {
    const deliveries = await Delivery.find({
      status: { $in: ['scheduled', 'in_transit'] },
    }).populate('customerId', 'name phone address');

    res.status(200).json({
      success: true,
      count: deliveries.length,
      data: deliveries,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getAllDeliveries,
  getDeliveryById,
  createDelivery,
  updateDelivery,
  updateDeliveryStatus,
  deleteDelivery,
  getDeliveriesByOrder,
  getDeliveriesByDriver,
  getPendingDeliveries,
};
