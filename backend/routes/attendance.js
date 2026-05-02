const express = require('express');
const { getAttendance, markAttendance, bulkMarkAttendance, deleteAttendance } = require('../controllers/attendance');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/').get(getAttendance).post(markAttendance);
router.route('/bulk').post(bulkMarkAttendance);
router.route('/:id').delete(authorize('admin'), deleteAttendance);

module.exports = router;
