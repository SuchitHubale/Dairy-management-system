const { body } = require('express-validator');

/**
 * Validation rules for creating a farm
 */
const createFarmValidation = [
  body('name')
    .notEmpty()
    .withMessage('Farm name is required')
    .isString()
    .withMessage('Farm name must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Farm name cannot exceed 100 characters'),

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

  body('address.country')
    .optional()
    .isString()
    .withMessage('Country must be a string')
    .trim(),

  body('establishedDate')
    .optional()
    .isISO8601()
    .withMessage('Established date must be a valid date'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

/**
 * Validation rules for updating a farm
 */
const updateFarmValidation = [
  body('name')
    .optional()
    .isString()
    .withMessage('Farm name must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Farm name cannot exceed 100 characters'),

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

  body('address.country')
    .optional()
    .isString()
    .withMessage('Country must be a string')
    .trim(),

  body('establishedDate')
    .optional()
    .isISO8601()
    .withMessage('Established date must be a valid date'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be a string')
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

module.exports = {
  createFarmValidation,
  updateFarmValidation,
};
