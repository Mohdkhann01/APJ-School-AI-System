const Result = require('../models/Result');

// @desc    Get all results
// @route   GET /api/v1/results
// @access  Private
exports.getResults = async (req, res, next) => {
  try {
    const query = {};
    if (req.user && req.user.role === 'student') {
      query.studentId = req.user.studentId;
    }
    const results = await Result.find(query).populate('studentId', 'firstName lastName class section enrollmentNo');
    res.status(200).json({ success: true, count: results.length, data: results });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Add a result
// @route   POST /api/v1/results
// @access  Private (Teacher/Admin)
exports.addResult = async (req, res, next) => {
  try {
    const result = await Result.create(req.body);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc    Delete a result
// @route   DELETE /api/v1/results/:id
// @access  Private (Admin)
exports.deleteResult = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can delete results.' });
    }
    const result = await Result.findByIdAndDelete(req.params.id);
    if (!result) return res.status(404).json({ success: false, message: 'Result not found.' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};
