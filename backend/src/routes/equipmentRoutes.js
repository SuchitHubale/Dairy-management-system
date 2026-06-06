const express = require('express');
const router = express.Router();
const {
  getAllEquipment,
  getEquipmentById,
  createEquipment,
  updateEquipment,
  deleteEquipment,
  getEquipmentByBranch,
  getMaintenanceDue,
} = require('../controllers/equipmentController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.get('/maintenance-due', getMaintenanceDue);
router.get('/branch/:branchId', getEquipmentByBranch);

router.route('/')
  .get(getAllEquipment)
  .post(authorize('admin', 'branch_manager'), createEquipment);

router.route('/:id')
  .get(getEquipmentById)
  .put(authorize('admin', 'branch_manager'), updateEquipment)
  .delete(authorize('admin'), deleteEquipment);

module.exports = router;
