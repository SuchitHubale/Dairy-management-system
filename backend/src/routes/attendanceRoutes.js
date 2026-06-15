const express = require('express');
const router = express.Router();
const {
  getAllAttendance,
  getAttendanceById,
  markAttendance,
  updateAttendance,
  markCheckOut,
  getAttendanceByEmployee,
  getAttendanceByDate,
} = require('../controllers/attendanceController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router.route('/')
  .get(getAllAttendance)
  .post(markAttendance);

router.get('/employee/:employeeId', getAttendanceByEmployee);
router.get('/date/:date', getAttendanceByDate);

router.put('/:id/checkout', markCheckOut);

router.route('/:id')
  .get(getAttendanceById)
  .put(authorize('admin', 'branch_manager'), updateAttendance);

module.exports = router;
