const express = require('express');
const router = express.Router();
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  updateStock,
} = require('../controllers/productController');
const { productValidation } = require('../validations/productValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/low-stock', getLowStockProducts);

router.route('/')
  .get(getAllProducts)
  .post(authorize('admin', 'branch_manager'), productValidation, validate, createProduct);

router.put('/:id/stock', authorize('admin', 'branch_manager', 'employee'), updateStock);

router.route('/:id')
  .get(getProductById)
  .put(authorize('admin', 'branch_manager'), productValidation, validate, updateProduct)
  .delete(authorize('admin'), deleteProduct);

module.exports = router;
