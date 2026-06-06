const { body } = require('express-validator');

const farmerValidation = [
  body('branchId')
    .notEmpty()
    .withMessage('Branch ID is required')
    .isMongoId()
    .withMessage('Invalid Branch ID format'),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Farmer name is required')
    .isLength({ max: 100 })
    .withMessage('Name cannot exceed 100 characters'),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Phone number is required')
    .matches(/^[0-9+\-() ]{7,15}$/)
    .withMessage('Please provide a valid phone number'),
  body('email')
    .optional({ checkFalsy: true })
    .trim()
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('bankAccount.accountNumber')
    .optional({ checkFalsy: true })
    .trim()
    .notEmpty()
    .withMessage('Bank account number cannot be empty if provided'),
  body('bankAccount.bankName')
    .optional({ checkFalsy: true })
    .trim()
    .notEmpty()
    .withMessage('Bank name cannot be empty if provided'),
  body('bankAccount.ifscCode')
    .optional({ checkFalsy: true })
    .trim()
    .notEmpty()
    .withMessage('IFSC code cannot be empty if provided'),
];

module.exports = { farmerValidation };
