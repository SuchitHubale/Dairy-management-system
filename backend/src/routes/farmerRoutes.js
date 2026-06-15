const express = require('express');
const router = express.Router();
const {
  getAllFarmers,
  getFarmerById,
  createFarmer,
  updateFarmer,
  deleteFarmer,
  getFarmersByBranch,
} = require('../controllers/farmerController');
const { farmerValidation } = require('../validations/farmerValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAllFarmers)
  .post(authorize('admin', 'branch_manager'), farmerValidation, validate, createFarmer);

router.get('/branch/:branchId', getFarmersByBranch);

router.route('/:id')
  .get(getFarmerById)
  .put(authorize('admin', 'branch_manager'), farmerValidation, validate, updateFarmer)
  .delete(authorize('admin'), deleteFarmer);

module.exports = router;
