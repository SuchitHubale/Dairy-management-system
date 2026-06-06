const express = require('express');
const router = express.Router();
const {
  getAllBatches,
  getBatchById,
  createBatch,
  updateBatch,
  deleteBatch,
  completeBatch,
  getBatchesByBranch,
} = require('../controllers/processingController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/branch/:branchId', getBatchesByBranch);
router.put('/:id/complete', authorize('admin', 'branch_manager'), completeBatch);

router.route('/')
  .get(getAllBatches)
  .post(authorize('admin', 'branch_manager'), createBatch);

router.route('/:id')
  .get(getBatchById)
  .put(authorize('admin', 'branch_manager'), updateBatch)
  .delete(authorize('admin'), deleteBatch);

module.exports = router;
