const express = require('express');
const { getFees, recordFeePayment, updateFeeStatus, deleteFee } = require('../controllers/fees');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/').get(getFees).post(recordFeePayment);
router.route('/:id').put(updateFeeStatus).delete(deleteFee);

module.exports = router;
