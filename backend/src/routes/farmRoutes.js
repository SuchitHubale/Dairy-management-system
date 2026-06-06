const express = require('express');
const router = express.Router();
const {
  getAllFarms,
  getFarmById,
  createFarm,
  updateFarm,
  deleteFarm,
} = require('../controllers/farmController');
const { createFarmValidation, updateFarmValidation } = require('../validations/farmValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAllFarms)
  .post(authorize('admin'), createFarmValidation, validate, createFarm);

router.route('/:id')
  .get(getFarmById)
  .put(authorize('admin', 'branch_manager'), updateFarmValidation, validate, updateFarm)
  .delete(authorize('admin'), deleteFarm);

module.exports = router;
