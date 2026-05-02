const Fee = require('../models/Fee');

// @desc    Get all fee records with live summary stats
// @route   GET /api/v1/fees?status=Paid&studentId=xxx
// @access  Private
exports.getFees = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.studentId) query.studentId = req.query.studentId;

    if (req.user.role === 'student') {
      query.studentId = req.user.studentId;
    }

    const fees = await Fee.find(query)
      .populate('studentId', 'firstName lastName class section enrollmentNo')
      .sort({ createdAt: -1 });

    // Live summary aggregation
    const [summary] = await Fee.aggregate([
      {
        $group: {
          _id: null,
          totalCollected: { $sum: { $cond: [{ $eq: ['$status', 'Paid'] }, '$amount', 0] } },
          totalPending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, '$amount', 0] } },
          paidCount: { $sum: { $cond: [{ $eq: ['$status', 'Paid'] }, 1, 0] } },
          pendingCount: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
        },
      },
    ]);

    res.status(200).json({
      success: true,
      count: fees.length,
      summary: summary || { totalCollected: 0, totalPending: 0, paidCount: 0, pendingCount: 0 },
      data: fees,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Record a fee payment
// @route   POST /api/v1/fees
// @access  Private (Admin)
exports.recordFeePayment = async (req, res, next) => {
  try {
    const { studentId, feeType, amount, dueDate } = req.body;

    if (!studentId || !feeType || !amount) {
      return res.status(400).json({ success: false, message: 'studentId, feeType and amount are required.' });
    }
    if (amount <= 0) {
      return res.status(400).json({ success: false, message: 'Amount must be greater than 0.' });
    }

    const fee = await Fee.create(req.body);
    res.status(201).json({ success: true, data: fee });
  } catch (err) {
    next(err);
  }
};

// @desc    Update fee status (mark as Paid)
// @route   PUT /api/v1/fees/:id
// @access  Private (Admin)
exports.updateFeeStatus = async (req, res, next) => {
  try {
    const fee = await Fee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found.' });
    res.status(200).json({ success: true, data: fee });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete fee record
// @route   DELETE /api/v1/fees/:id
// @access  Private (Admin)
exports.deleteFee = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete fees.' });
    }
    const fee = await Fee.findByIdAndDelete(req.params.id);
    if (!fee) return res.status(404).json({ success: false, message: 'Fee record not found.' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
