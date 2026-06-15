const express = require('express');
const router = express.Router();
const {
  getAllInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  markAsPaid,
  getInvoicesByCustomer,
  getInvoicesByOrder,
} = require('../controllers/invoiceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/customer/:customerId', getInvoicesByCustomer);
router.get('/order/:orderId', getInvoicesByOrder);
router.put('/:id/pay', authorize('admin', 'branch_manager'), markAsPaid);

router.route('/')
  .get(getAllInvoices)
  .post(authorize('admin', 'branch_manager'), createInvoice);

router.route('/:id')
  .get(getInvoiceById)
  .put(authorize('admin', 'branch_manager'), updateInvoice)
  .delete(authorize('admin'), deleteInvoice);

module.exports = router;
