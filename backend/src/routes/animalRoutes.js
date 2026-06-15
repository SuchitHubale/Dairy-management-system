const express = require('express');
const router = express.Router();
const {
  getAllAnimals,
  getAnimalById,
  createAnimal,
  updateAnimal,
  deleteAnimal,
  getAnimalsByBranch,
} = require('../controllers/animalController');

const {
  getAllVaccinations,
  getVaccinationById,
  createVaccination,
  updateVaccination,
  deleteVaccination,
  getVaccinationsByAnimal,
  getUpcomingVaccinations,
} = require('../controllers/vaccinationController');

const {
  getAllHealthRecords,
  getHealthRecordById,
  createHealthRecord,
  updateHealthRecord,
  deleteHealthRecord,
  getHealthRecordsByAnimal,
} = require('../controllers/animalHealthController');

const {
  createAnimalValidation,
  updateAnimalValidation,
  createVaccinationValidation,
  updateVaccinationValidation,
  createHealthRecordValidation,
  updateHealthRecordValidation,
} = require('../validations/animalValidation');
const validate = require('../middleware/validate');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// --- Vaccination Routes ---
router.get('/vaccinations/upcoming', getUpcomingVaccinations);
router.get('/vaccinations/animal/:animalId', getVaccinationsByAnimal);
router.route('/vaccinations')
  .get(getAllVaccinations)
  .post(authorize('admin', 'branch_manager'), createVaccinationValidation, validate, createVaccination);
router.route('/vaccinations/:id')
  .get(getVaccinationById)
  .put(authorize('admin', 'branch_manager'), updateVaccinationValidation, validate, updateVaccination)
  .delete(authorize('admin'), deleteVaccination);

// --- Health Record Routes ---
router.get('/health-records/animal/:animalId', getHealthRecordsByAnimal);
router.route('/health-records')
  .get(getAllHealthRecords)
  .post(authorize('admin', 'branch_manager'), createHealthRecordValidation, validate, createHealthRecord);
router.route('/health-records/:id')
  .get(getHealthRecordById)
  .put(authorize('admin', 'branch_manager'), updateHealthRecordValidation, validate, updateHealthRecord)
  .delete(authorize('admin'), deleteHealthRecord);

// --- Animal Routes ---
router.get('/branch/:branchId', getAnimalsByBranch);
router.route('/')
  .get(getAllAnimals)
  .post(authorize('admin', 'branch_manager'), createAnimalValidation, validate, createAnimal);
router.route('/:id')
  .get(getAnimalById)
  .put(authorize('admin', 'branch_manager'), updateAnimalValidation, validate, updateAnimal)
  .delete(authorize('admin'), deleteAnimal);

module.exports = router;
