const express = require('express');
const router = express.Router();
const { getDashboardReport } = require('../controllers/reportsController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', authorize('admin', 'branch_manager'), getDashboardReport);

module.exports = router;
