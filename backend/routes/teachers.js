const express = require('express');
const { getTeachers, createTeacher, updateTeacher, deleteTeacher, resetPassword } = require('../controllers/teachers');
const { protect } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

router.route('/').get(getTeachers).post(createTeacher);
router.route('/:id').put(updateTeacher).delete(deleteTeacher);
router.route('/:id/reset-password').put(resetPassword);

module.exports = router;
