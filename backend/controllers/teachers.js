const User = require('../models/User');
const Notice = require('../models/Notice');

// Generate unique teacher login ID
const generateTeacherId = async () => {
  const year = new Date().getFullYear();
  const count = await User.countDocuments({ role: 'teacher' });
  const seq = String(count + 1).padStart(3, '0');
  const id = `TCH-${year}-${seq}`;
  const exists = await User.findOne({ loginId: id });
  if (exists) return `TCH-${year}-${String(count + 2).padStart(3, '0')}`;
  return id;
};

const formatDobPassword = (dob) => {
  if (!dob) return '12345678';
  const parts = dob.split('-');
  if (parts.length === 3) {
    // YYYY-MM-DD format
    return `${parts[2]}${parts[1]}${parts[0]}`;
  }
  return dob.replace(/-/g, '');
};

// @desc    Get all teachers (admin view) or self (teacher view)
// @route   GET /api/v1/teachers
// @access  Private
exports.getTeachers = async (req, res, next) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    res.status(200).json({ success: true, count: teachers.length, data: teachers });
  } catch (err) {
    next(err);
  }
};

// @desc    Add teacher + auto-create login account
// @route   POST /api/v1/teachers
// @access  Private (Admin only)
exports.createTeacher = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can add teachers.' });
    }

    const { name, subject, dateOfBirth, assignedClass, assignedSection, phone, email } = req.body;

    if (!name) return res.status(400).json({ success: false, message: 'Teacher name is required.' });

    const loginId = await generateTeacherId();
    const password = formatDobPassword(dateOfBirth);

    const teacher = await User.create({
      name,
      loginId,
      email: email || undefined,
      password,
      role: 'teacher',
      assignedClass: assignedClass || '',
      assignedSection: assignedSection || '',
      phone: phone || '',
      dateOfBirth: password,
    });

    res.status(201).json({
      success: true,
      data: teacher,
      credentials: {
        loginId,
        password,
        message: `Teacher login created. ID: ${loginId}, Password: ${password} (DOB: ${dateOfBirth || 'not set'})`,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update teacher
// @route   PUT /api/v1/teachers/:id
// @access  Private (Admin)
exports.updateTeacher = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can update teacher records.' });
    }
    // Don't allow changing role via this endpoint
    delete req.body.role;
    delete req.body.password;

    const teacher = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).select('-password');
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found.' });
    res.status(200).json({ success: true, data: teacher });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete teacher
// @route   DELETE /api/v1/teachers/:id
// @access  Private (Admin)
exports.deleteTeacher = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can delete teachers.' });
    }
    const teacher = await User.findOneAndDelete({ _id: req.params.id, role: 'teacher' });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found.' });
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};

// @desc    Reset teacher/student password to DOB
// @route   PUT /api/v1/teachers/:id/reset-password
// @access  Private (Admin)
exports.resetPassword = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('+password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    user.password = user.dateOfBirth || '12345678';
    await user.save();
    res.status(200).json({ success: true, message: 'Password reset to date of birth.' });
  } catch (err) {
    next(err);
  }
};
