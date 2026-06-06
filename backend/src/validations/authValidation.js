const { body } = require('express-validator');

const ROLES = ['admin', 'branch_manager', 'employee', 'farmer', 'customer'];
const SELF_REGISTER_ROLES = ['farmer', 'customer'];

const loginValidation = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  body('role')
    .notEmpty()
    .withMessage('Please select your role')
    .isIn(ROLES)
    .withMessage('Invalid role selected'),
];

const registerValidation = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('role')
    .notEmpty()
    .withMessage('Please select a role')
    .isIn(SELF_REGISTER_ROLES)
    .withMessage('Public registration is only allowed for Farmer or Customer accounts'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-() ]{7,15}$/)
    .withMessage('Please provide a valid phone number'),
];

const updateProfileValidation = [
  body('name')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('phone')
    .optional()
    .trim()
    .matches(/^[0-9+\-() ]{7,15}$/)
    .withMessage('Please provide a valid phone number'),
];

module.exports = {
  registerValidation,
  loginValidation,
  updateProfileValidation,
  ROLES,
  SELF_REGISTER_ROLES,
};
