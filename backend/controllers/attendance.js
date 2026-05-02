const Attendance = require('../models/Attendance');
const Student = require('../models/Student');

// @desc    Get all attendance records with optional date/class filters
// @route   GET /api/v1/attendance?date=YYYY-MM-DD&class=10A
// @access  Private
exports.getAttendance = async (req, res, next) => {
  try {
    const query = {};

    // Filter by date if provided
    if (req.query.date) {
      const start = new Date(req.query.date);
      start.setHours(0, 0, 0, 0);
      const end = new Date(req.query.date);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    // Filter by class if provided
    if (req.query.class) {
      query.class = req.query.class;
    }

    if (req.user && req.user.role === 'student') {
      query.studentId = req.user.studentId;
    }

    const attendance = await Attendance.find(query)
      .populate('studentId', 'firstName lastName class section enrollmentNo')
      .sort({ date: -1 });

    // Summary stats
    const presentCount = attendance.filter(a => a.status === 'Present').length;
    const absentCount = attendance.filter(a => a.status === 'Absent').length;

    res.status(200).json({
      success: true,
      count: attendance.length,
      summary: { present: presentCount, absent: absentCount },
      data: attendance,
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Mark attendance for a student
// @route   POST /api/v1/attendance
// @access  Private (Teacher/Admin)
exports.markAttendance = async (req, res, next) => {
  try {
    const { studentId, class: cls, section, status } = req.body;

    if (!studentId || !status) {
      return res.status(400).json({ success: false, message: 'studentId and status are required.' });
    }
    if (!['Present', 'Absent', 'Late'].includes(status)) {
      return res.status(400).json({ success: false, message: 'status must be Present, Absent, or Late.' });
    }

    // Prevent duplicate attendance for same student on same day
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const existing = await Attendance.findOne({
      studentId,
      date: { $gte: today, $lt: tomorrow },
    });

    if (existing) {
      // Update existing instead of creating duplicate
      existing.status = status;
      await existing.save();
      return res.status(200).json({ success: true, message: 'Attendance updated.', data: existing });
    }

    const attendance = await Attendance.create(req.body);
    res.status(201).json({ success: true, data: attendance });
  } catch (err) {
    next(err);
  }
};

// @desc    Bulk mark attendance for a class
// @route   POST /api/v1/attendance/bulk
// @access  Private (Teacher/Admin)
exports.bulkMarkAttendance = async (req, res, next) => {
  try {
    const { records } = req.body; // [{ studentId, status }]
    if (!Array.isArray(records) || records.length === 0) {
      return res.status(400).json({ success: false, message: 'records array is required.' });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const ops = records.map(r => ({
      updateOne: {
        filter: { studentId: r.studentId, date: { $gte: today } },
        update: { $set: { status: r.status, date: new Date(), class: r.class, section: r.section } },
        upsert: true,
      },
    }));

    await Attendance.bulkWrite(ops);
    res.status(200).json({ success: true, message: `Attendance marked for ${records.length} students.` });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete attendance record
// @route   DELETE /api/v1/attendance/:id
// @access  Private (Admin)
exports.deleteAttendance = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete attendance records.' });
    }
    const attendance = await Attendance.findByIdAndDelete(req.params.id);
    if (!attendance) return res.status(404).json({ success: false, message: 'Attendance record not found.' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
