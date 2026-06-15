const { body } = require('express-validator');

const milkCollectionValidation = [
  body('farmerId')
    .notEmpty()
    .withMessage('Farmer ID is required')
    .isMongoId()
    .withMessage('Invalid Farmer ID format'),
  body('branchId')
    .notEmpty()
    .withMessage('Branch ID is required')
    .isMongoId()
    .withMessage('Invalid Branch ID format'),
  body('session')
    .notEmpty()
    .withMessage('Session is required')
    .isIn(['morning', 'evening'])
    .withMessage('Session must be morning or evening'),
  body('quantityLiters')
    .notEmpty()
    .withMessage('Quantity in liters is required')
    .isFloat({ min: 0.1 })
    .withMessage('Quantity must be at least 0.1 liters'),
  body('fatPercentage')
    .notEmpty()
    .withMessage('FAT percentage is required')
    .isFloat({ min: 0, max: 15 })
    .withMessage('FAT percentage must be between 0 and 15'),
  body('snfPercentage')
    .notEmpty()
    .withMessage('SNF percentage is required')
    .isFloat({ min: 0, max: 15 })
    .withMessage('SNF percentage must be between 0 and 15'),
  body('ratePerLiter')
    .notEmpty()
    .withMessage('Rate per liter is required')
    .isFloat({ min: 0 })
    .withMessage('Rate per liter cannot be negative'),
];

module.exports = { milkCollectionValidation };
