const { body } = require('express-validator');

// ─── Animal Validations ─────────────────────────────────────────────────────

/**
 * Validation rules for creating an animal
 */
const createAnimalValidation = [
  body('branchId')
    .notEmpty()
    .withMessage('Branch ID is required')
    .isMongoId()
    .withMessage('Branch ID must be a valid MongoDB ObjectId'),

  body('tagNumber')
    .notEmpty()
    .withMessage('Tag number is required')
    .isString()
    .withMessage('Tag number must be a string')
    .trim(),

  body('breed')
    .notEmpty()
    .withMessage('Breed is required')
    .isString()
    .withMessage('Breed must be a string')
    .trim(),

  body('species')
    .optional()
    .isIn(['cow', 'buffalo', 'goat'])
    .withMessage('Species must be one of: cow, buffalo, goat'),

  body('gender')
    .notEmpty()
    .withMessage('Gender is required')
    .isIn(['male', 'female'])
    .withMessage('Gender must be one of: male, female'),

  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Date of birth must be a valid date'),

  body('weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Weight must be a non-negative number'),

  body('status')
    .optional()
    .isIn(['active', 'sick', 'dry', 'sold', 'deceased'])
    .withMessage('Status must be one of: active, sick, dry, sold, deceased'),

  body('lactationStatus')
    .optional()
    .isIn(['lactating', 'dry', 'pregnant', 'not_applicable'])
    .withMessage('Lactation status must be one of: lactating, dry, pregnant, not_applicable'),

  body('purchaseDate')
    .optional()
    .isISO8601()
    .withMessage('Purchase date must be a valid date'),

  body('purchasePrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Purchase price must be a non-negative number'),

  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
];

/**
 * Validation rules for updating an animal
 */
const updateAnimalValidation = [
  body('branchId')
    .optional()
    .isMongoId()
    .withMessage('Branch ID must be a valid MongoDB ObjectId'),

  body('tagNumber')
    .optional()
    .isString()
    .withMessage('Tag number must be a string')
    .trim(),

  body('breed')
    .optional()
    .isString()
    .withMessage('Breed must be a string')
    .trim(),

  body('species')
    .optional()
    .isIn(['cow', 'buffalo', 'goat'])
    .withMessage('Species must be one of: cow, buffalo, goat'),

  body('gender')
    .optional()
    .isIn(['male', 'female'])
    .withMessage('Gender must be one of: male, female'),

  body('dateOfBirth')
    .optional()
    .isISO8601()
    .withMessage('Date of birth must be a valid date'),

  body('weight')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Weight must be a non-negative number'),

  body('status')
    .optional()
    .isIn(['active', 'sick', 'dry', 'sold', 'deceased'])
    .withMessage('Status must be one of: active, sick, dry, sold, deceased'),

  body('lactationStatus')
    .optional()
    .isIn(['lactating', 'dry', 'pregnant', 'not_applicable'])
    .withMessage('Lactation status must be one of: lactating, dry, pregnant, not_applicable'),

  body('purchaseDate')
    .optional()
    .isISO8601()
    .withMessage('Purchase date must be a valid date'),

  body('purchasePrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Purchase price must be a non-negative number'),

  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
];

// ─── Vaccination Validations ────────────────────────────────────────────────

/**
 * Validation rules for creating a vaccination record
 */
const createVaccinationValidation = [
  body('animalId')
    .notEmpty()
    .withMessage('Animal ID is required')
    .isMongoId()
    .withMessage('Animal ID must be a valid MongoDB ObjectId'),

  body('vaccineName')
    .notEmpty()
    .withMessage('Vaccine name is required')
    .isString()
    .withMessage('Vaccine name must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Vaccine name cannot exceed 100 characters'),

  body('dateAdministered')
    .optional()
    .isISO8601()
    .withMessage('Date administered must be a valid date'),

  body('nextDueDate')
    .optional()
    .isISO8601()
    .withMessage('Next due date must be a valid date'),

  body('administeredBy')
    .optional()
    .isMongoId()
    .withMessage('Administered by must be a valid MongoDB ObjectId'),

  body('batchNumber')
    .optional()
    .isString()
    .withMessage('Batch number must be a string')
    .trim(),

  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
];

/**
 * Validation rules for updating a vaccination record
 */
const updateVaccinationValidation = [
  body('animalId')
    .optional()
    .isMongoId()
    .withMessage('Animal ID must be a valid MongoDB ObjectId'),

  body('vaccineName')
    .optional()
    .isString()
    .withMessage('Vaccine name must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Vaccine name cannot exceed 100 characters'),

  body('dateAdministered')
    .optional()
    .isISO8601()
    .withMessage('Date administered must be a valid date'),

  body('nextDueDate')
    .optional()
    .isISO8601()
    .withMessage('Next due date must be a valid date'),

  body('administeredBy')
    .optional()
    .isMongoId()
    .withMessage('Administered by must be a valid MongoDB ObjectId'),

  body('batchNumber')
    .optional()
    .isString()
    .withMessage('Batch number must be a string')
    .trim(),

  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
    .isLength({ max: 500 })
    .withMessage('Notes cannot exceed 500 characters'),
];

// ─── Health Record Validations ──────────────────────────────────────────────

/**
 * Validation rules for creating a health record
 */
const createHealthRecordValidation = [
  body('animalId')
    .notEmpty()
    .withMessage('Animal ID is required')
    .isMongoId()
    .withMessage('Animal ID must be a valid MongoDB ObjectId'),

  body('recordDate')
    .optional()
    .isISO8601()
    .withMessage('Record date must be a valid date'),

  body('condition')
    .notEmpty()
    .withMessage('Condition is required')
    .isString()
    .withMessage('Condition must be a string')
    .trim()
    .isLength({ max: 200 })
    .withMessage('Condition cannot exceed 200 characters'),

  body('symptoms')
    .optional()
    .isArray()
    .withMessage('Symptoms must be an array'),

  body('symptoms.*')
    .optional()
    .isString()
    .withMessage('Each symptom must be a string')
    .trim(),

  body('diagnosis')
    .optional()
    .isString()
    .withMessage('Diagnosis must be a string')
    .isLength({ max: 500 })
    .withMessage('Diagnosis cannot exceed 500 characters'),

  body('treatment')
    .optional()
    .isString()
    .withMessage('Treatment must be a string')
    .isLength({ max: 500 })
    .withMessage('Treatment cannot exceed 500 characters'),

  body('veterinarian')
    .optional()
    .isString()
    .withMessage('Veterinarian must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Veterinarian name cannot exceed 100 characters'),

  body('cost')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Cost must be a non-negative number'),

  body('followUpDate')
    .optional()
    .isISO8601()
    .withMessage('Follow-up date must be a valid date'),

  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
];

/**
 * Validation rules for updating a health record
 */
const updateHealthRecordValidation = [
  body('animalId')
    .optional()
    .isMongoId()
    .withMessage('Animal ID must be a valid MongoDB ObjectId'),

  body('recordDate')
    .optional()
    .isISO8601()
    .withMessage('Record date must be a valid date'),

  body('condition')
    .optional()
    .isString()
    .withMessage('Condition must be a string')
    .trim()
    .isLength({ max: 200 })
    .withMessage('Condition cannot exceed 200 characters'),

  body('symptoms')
    .optional()
    .isArray()
    .withMessage('Symptoms must be an array'),

  body('symptoms.*')
    .optional()
    .isString()
    .withMessage('Each symptom must be a string')
    .trim(),

  body('diagnosis')
    .optional()
    .isString()
    .withMessage('Diagnosis must be a string')
    .isLength({ max: 500 })
    .withMessage('Diagnosis cannot exceed 500 characters'),

  body('treatment')
    .optional()
    .isString()
    .withMessage('Treatment must be a string')
    .isLength({ max: 500 })
    .withMessage('Treatment cannot exceed 500 characters'),

  body('veterinarian')
    .optional()
    .isString()
    .withMessage('Veterinarian must be a string')
    .trim()
    .isLength({ max: 100 })
    .withMessage('Veterinarian name cannot exceed 100 characters'),

  body('cost')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Cost must be a non-negative number'),

  body('followUpDate')
    .optional()
    .isISO8601()
    .withMessage('Follow-up date must be a valid date'),

  body('notes')
    .optional()
    .isString()
    .withMessage('Notes must be a string')
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
];

module.exports = {
  createAnimalValidation,
  updateAnimalValidation,
  createVaccinationValidation,
  updateVaccinationValidation,
  createHealthRecordValidation,
  updateHealthRecordValidation,
};
