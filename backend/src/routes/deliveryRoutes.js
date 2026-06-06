const express = require('express');
const router = express.Router();
const {
  getAllDeliveries,
  getDeliveryById,
  createDelivery,
  updateDelivery,
  updateDeliveryStatus,
  deleteDelivery,
  getDeliveriesByOrder,
  getDeliveriesByDriver,
  getPendingDeliveries,
} = require('../controllers/deliveryController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/pending', getPendingDeliveries);
router.get('/order/:orderId', getDeliveriesByOrder);
router.get('/driver/:driverId', getDeliveriesByDriver);
router.put('/:id/status', updateDeliveryStatus);

router.route('/')
  .get(getAllDeliveries)
  .post(authorize('admin', 'branch_manager'), createDelivery);

router.route('/:id')
  .get(getDeliveryById)
  .put(authorize('admin', 'branch_manager'), updateDelivery)
  .delete(authorize('admin'), deleteDelivery);

module.exports = router;
