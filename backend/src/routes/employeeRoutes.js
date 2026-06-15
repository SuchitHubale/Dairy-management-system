const express = require('express');
const router = express.Router();
const {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  updateEmployee,
  deleteEmployee,
  getEmployeesByBranch,
} = require('../controllers/employeeController');
const { employeeValidation } = require('../validations/employeeValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAllEmployees)
  .post(authorize('admin', 'branch_manager'), employeeValidation, validate, createEmployee);

router.get('/branch/:branchId', getEmployeesByBranch);

router.route('/:id')
  .get(getEmployeeById)
  .put(authorize('admin', 'branch_manager'), employeeValidation, validate, updateEmployee)
  .delete(authorize('admin'), deleteEmployee);

module.exports = router;
