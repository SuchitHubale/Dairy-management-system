const express = require('express');
const router = express.Router();
const {
  getAllCustomers,
  getCustomerById,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} = require('../controllers/customerController');
const { customerValidation } = require('../validations/customerValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAllCustomers)
  .post(customerValidation, validate, createCustomer);

router.route('/:id')
  .get(getCustomerById)
  .put(customerValidation, validate, updateCustomer)
  .delete(authorize('admin'), deleteCustomer);

module.exports = router;
