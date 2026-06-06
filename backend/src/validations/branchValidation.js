const { body } = require('express-validator');

/**
 * Validation rules for creating a branch
 */
const createBranchValidation = [
  body('farmId')
    .notEmpty()
    .withMessage('Farm ID is required')
    .isMongoId()
    .withMessage('Farm ID must be a valid MongoDB ObjectId'),

  body('name')
    .notEmpty()
    .withMessage('Branch name is required')
    .isString()
    .withMessage('Branch name must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Branch name cannot exceed 100 characters'),

  body('managerId')
    .optional()
    .isMongoId()
    .withMessage('Manager ID must be a valid MongoDB ObjectId'),

  body('address.street')
    .optional()
    .isString()
    .withMessage('Street must be a string')
    .trim(),

  body('address.city')
    .optional()
    .isString()
    .withMessage('City must be a string')
    .trim(),

  body('address.state')
    .optional()
    .isString()
    .withMessage('State must be a string')
    .trim(),

  body('address.zipCode')
    .optional()
    .isString()
    .withMessage('Zip code must be a string')
    .trim(),

  body('capacityAnimals')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Capacity must be a non-negative integer'),

  body('contactPhone')
    .optional()
    .isString()
    .withMessage('Contact phone must be a string')
    .trim(),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

/**
 * Validation rules for updating a branch
 */
const updateBranchValidation = [
  body('farmId')
    .optional()
    .isMongoId()
    .withMessage('Farm ID must be a valid MongoDB ObjectId'),

  body('name')
    .optional()
    .isString()
    .withMessage('Branch name must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Branch name cannot exceed 100 characters'),

  body('managerId')
    .optional()
    .isMongoId()
    .withMessage('Manager ID must be a valid MongoDB ObjectId'),

  body('address.street')
    .optional()
    .isString()
    .withMessage('Street must be a string')
    .trim(),

  body('address.city')
    .optional()
    .isString()
    .withMessage('City must be a string')
    .trim(),

  body('address.state')
    .optional()
    .isString()
    .withMessage('State must be a string')
    .trim(),

  body('address.zipCode')
    .optional()
    .isString()
    .withMessage('Zip code must be a string')
    .trim(),

  body('capacityAnimals')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Capacity must be a non-negative integer'),

  body('contactPhone')
    .optional()
    .isString()
    .withMessage('Contact phone must be a string')
    .trim(),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

module.exports = {
  createBranchValidation,
  updateBranchValidation,
};
