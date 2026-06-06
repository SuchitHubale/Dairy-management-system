const express = require('express');
const router = express.Router();
const {
  getAllCollections,
  getCollectionById,
  createCollection,
  updateCollection,
  deleteCollection,
  getCollectionsByFarmer,
  getCollectionsByDate,
  getDailySummary,
} = require('../controllers/milkCollectionController');
const { milkCollectionValidation } = require('../validations/milkCollectionValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/summary/daily', getDailySummary);
router.get('/farmer/:farmerId', getCollectionsByFarmer);
router.get('/date/:date', getCollectionsByDate);

router.route('/')
  .get(getAllCollections)
  .post(authorize('admin', 'branch_manager', 'employee'), milkCollectionValidation, validate, createCollection);

router.route('/:id')
  .get(getCollectionById)
  .put(authorize('admin', 'branch_manager'), milkCollectionValidation, validate, updateCollection)
  .delete(authorize('admin'), deleteCollection);

module.exports = router;
