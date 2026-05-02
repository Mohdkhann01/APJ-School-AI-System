const Student = require('../models/Student');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Fee = require('../models/Fee');
const Result = require('../models/Result');

// @desc    Get comprehensive dashboard statistics (all live from DB)
// @route   GET /api/v1/dashboard/stats
// @access  Private
exports.getStats = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Parallel queries for performance
    const [
      studentCount,
      teacherCount,
      attendanceToday,
      paidFees,
      pendingFees,
      recentStudents,
    ] = await Promise.all([
      Student.countDocuments(),
      User.countDocuments({ role: 'teacher' }),
      Attendance.find({ date: { $gte: today, $lt: tomorrow } }),
      Fee.find({ status: 'Paid' }),
      Fee.find({ status: 'Pending' }),
      Student.find().sort({ createdAt: -1 }).limit(5).select('firstName lastName class section createdAt'),
    ]);

    const presentCount = attendanceToday.filter(a => a.status === 'Present').length;
    const absentCount = attendanceToday.filter(a => a.status === 'Absent').length;
    const attendanceRate = attendanceToday.length > 0
      ? ((presentCount / attendanceToday.length) * 100).toFixed(1)
      : 0;

    const totalFeesCollected = paidFees.reduce((acc, f) => acc + (f.amount || 0), 0);
    const totalFeesPending = pendingFees.reduce((acc, f) => acc + (f.amount || 0), 0);

    res.status(200).json({
      success: true,
      data: {
        studentCount,
        teacherCount,
        attendanceRate: parseFloat(attendanceRate),
        presentToday: presentCount,
        absentToday: absentCount,
        totalFeesCollected,
        totalFeesPending,
        pendingStudentsCount: pendingFees.length,
        recentStudents,
        lastUpdated: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};
