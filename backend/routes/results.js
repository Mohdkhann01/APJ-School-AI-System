const express = require('express');
const { getResults, addResult, deleteResult } = require('../controllers/results');

const router = express.Router();
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

router
  .route('/')
  .get(getResults)
  .post(authorize('admin', 'teacher'), addResult);

router
  .route('/:id')
  .delete(authorize('admin'), deleteResult);

module.exports = router;
