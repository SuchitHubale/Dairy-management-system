const express = require('express');
const router = express.Router();
const {
  getAllVehicles,
  getVehicleById,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getAvailableVehicles,
} = require('../controllers/vehicleController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/available', getAvailableVehicles);

router.route('/')
  .get(getAllVehicles)
  .post(authorize('admin', 'branch_manager'), createVehicle);

router.route('/:id')
  .get(getVehicleById)
  .put(authorize('admin', 'branch_manager'), updateVehicle)
  .delete(authorize('admin'), deleteVehicle);

module.exports = router;
