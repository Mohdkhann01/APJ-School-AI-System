const express = require('express');
const { register, login, getMe, updatePassword, getUsers, toggleUser } = require('../controllers/auth');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/updatepassword', protect, updatePassword);
router.get('/users', protect, authorize('admin'), getUsers);
router.put('/users/:id/toggle', protect, authorize('admin'), toggleUser);

module.exports = router;
