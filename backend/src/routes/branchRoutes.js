const express = require('express');
const router = express.Router();
const {
  getAllBranches,
  getBranchById,
  createBranch,
  updateBranch,
  deleteBranch,
  getBranchesByFarm,
} = require('../controllers/branchController');
const { createBranchValidation, updateBranchValidation } = require('../validations/branchValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAllBranches)
  .post(authorize('admin'), createBranchValidation, validate, createBranch);

router.get('/farm/:farmId', getBranchesByFarm);

router.route('/:id')
  .get(getBranchById)
  .put(authorize('admin', 'branch_manager'), updateBranchValidation, validate, updateBranch)
  .delete(authorize('admin'), deleteBranch);

module.exports = router;
