const express = require('express');
const router = express.Router();
const {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrder,
  updateOrderStatus,
  deleteOrder,
  getOrdersByCustomer,
  getOrdersByStatus,
} = require('../controllers/orderController');
const { orderValidation } = require('../validations/orderValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/customer/:customerId', getOrdersByCustomer);
router.get('/status/:status', getOrdersByStatus);
router.put('/:id/status', updateOrderStatus);

router.route('/')
  .get(getAllOrders)
  .post(orderValidation, validate, createOrder);

router.route('/:id')
  .get(getOrderById)
  .put(authorize('admin', 'branch_manager'), updateOrder)
  .delete(authorize('admin'), deleteOrder);

module.exports = router;
