const express = require('express');
const router = express.Router();
const {
  getAllPayments,
  getPaymentById,
  createPaymentCycle,
  updatePayment,
  approvePayment,
  markAsPaid,
  getPaymentsByFarmer,
} = require('../controllers/farmerPaymentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAllPayments)
  .post(authorize('admin', 'branch_manager'), createPaymentCycle);

router.get('/farmer/:farmerId', getPaymentsByFarmer);

router.put('/:id/approve', authorize('admin'), approvePayment);
router.put('/:id/pay', authorize('admin'), markAsPaid);

router.route('/:id')
  .get(getPaymentById)
  .put(authorize('admin', 'branch_manager'), updatePayment);

module.exports = router;
