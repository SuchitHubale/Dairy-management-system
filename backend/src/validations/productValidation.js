const { body } = require('express-validator');

const productValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Product name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(['milk', 'curd', 'butter', 'ghee', 'paneer', 'cheese', 'cream', 'buttermilk', 'ice_cream', 'other'])
    .withMessage('Invalid category'),
  body('unit')
    .notEmpty()
    .withMessage('Unit is required')
    .isIn(['liter', 'kg', 'gram', 'piece', 'pack'])
    .withMessage('Invalid unit type'),
  body('basePrice')
    .notEmpty()
    .withMessage('Base price is required')
    .isFloat({ min: 0 })
    .withMessage('Base price cannot be negative'),
  body('sellingPrice')
    .notEmpty()
    .withMessage('Selling price is required')
    .isFloat({ min: 0 })
    .withMessage('Selling price cannot be negative'),
  body('stock')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Stock level cannot be negative'),
  body('minStockLevel')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Minimum stock level cannot be negative'),
];

module.exports = { productValidation };
