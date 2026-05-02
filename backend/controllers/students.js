const Student = require('../models/Student');
const User = require('../models/User');

// Generate unique student login ID
const generateStudentId = async () => {
  const year = new Date().getFullYear();
  const count = await User.countDocuments({ role: 'student' });
  const seq = String(count + 1).padStart(3, '0');
  const id = `STU-${year}-${seq}`;
  // Ensure uniqueness
  const exists = await User.findOne({ loginId: id });
  if (exists) return `STU-${year}-${String(count + 2).padStart(3, '0')}`;
  return id;
};

// Format DOB as password: DDMMYYYY
const formatDobPassword = (dob) => {
  if (!dob) return '12345678';
  const parts = dob.split('-');
  if (parts.length === 3) {
    // YYYY-MM-DD format from input type="date"
    return `${parts[2]}${parts[1]}${parts[0]}`;
  }
  return dob.replace(/-/g, '');
};

// @desc    Get all students
// @route   GET /api/v1/students?class=6&section=A
// @access  Private
exports.getStudents = async (req, res, next) => {
  try {
    const query = {};
    if (req.query.class) query.class = req.query.class;
    if (req.query.section) query.section = req.query.section;

    // Teachers only see their own class
    if (req.user.role === 'teacher') {
      query.class = req.user.assignedClass;
      if (req.user.assignedSection) query.section = req.user.assignedSection;
    }

    const students = await Student.find(query)
      .populate('userId', 'loginId isActive')
      .sort({ class: 1, firstName: 1 });

    res.status(200).json({ success: true, count: students.length, data: students });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single student
// @route   GET /api/v1/students/:id
// @access  Private
exports.getStudent = async (req, res, next) => {
  try {
    let query = { _id: req.params.id };

    // Students can only fetch their own record
    if (req.user.role === 'student') {
      const user = await User.findById(req.user.id);
      query._id = user.studentId;
    }

    const student = await Student.findOne(query).populate('userId', 'loginId isActive');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
    res.status(200).json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

// @desc    Create student + auto-create login account
// @route   POST /api/v1/students
// @access  Private (Admin only)
exports.createStudent = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can add students.' });
    }

    const { firstName, lastName, dateOfBirth, enrollmentNo, class: cls, section, parentName, parentContact, gender, address } = req.body;

    // Generate login ID and password
    const loginId = await generateStudentId();
    const password = formatDobPassword(dateOfBirth);
    const dobStr = dateOfBirth ? new Date(dateOfBirth).toLocaleDateString('en-IN') : 'Not set';

    // Create student record
    const student = await Student.create({
      firstName, lastName, dateOfBirth, enrollmentNo,
      class: cls, section, parentName, parentContact, gender, address,
    });

    // Create login user account
    const userAccount = await User.create({
      name: `${firstName} ${lastName}`,
      loginId,
      password,
      role: 'student',
      studentId: student._id,
      assignedClass: cls,
      assignedSection: section,
      dateOfBirth: password, // store formatted DOB
    });

    // Link user to student
    student.userId = userAccount._id;
    await student.save();

    res.status(201).json({
      success: true,
      data: student,
      credentials: {
        loginId,
        password,
        message: `Student login created. ID: ${loginId}, Password: ${password} (DOB: ${dobStr})`,
      },
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update student
// @route   PUT /api/v1/students/:id
// @access  Private (Admin)
exports.updateStudent = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can update student records.' });
    }
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });
    res.status(200).json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete student + linked user account
// @route   DELETE /api/v1/students/:id
// @access  Private (Admin)
exports.deleteStudent = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Only admins can delete students.' });
    }
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

    // Also delete linked user account
    if (student.userId) await User.findByIdAndDelete(student.userId);
    await student.deleteOne();

    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
