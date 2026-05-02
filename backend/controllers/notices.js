const Notice = require('../models/Notice');
const User = require('../models/User');

// @desc    Get notices (filtered by role and class)
// @route   GET /api/v1/notices
// @access  Private
exports.getNotices = async (req, res, next) => {
  try {
    const user = req.user;
    const query = { $or: [{ targetRole: 'all' }, { targetRole: user.role }] };

    // For teachers: see notices for all or teacher role; for their class
    if (user.role === 'teacher') {
      query.$or.push({ targetRole: 'teacher' });
    }

    // For students: see notices targeted at all or student, and their class or null class
    if (user.role === 'student') {
      const fullUser = await User.findById(user.id);
      query.$and = [
        { $or: [{ targetClass: null }, { targetClass: '' }, { targetClass: fullUser.assignedClass }] }
      ];
    }

    const notices = await Notice.find(query)
      .populate('createdBy', 'name role loginId')
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(50);

    res.status(200).json({ success: true, count: notices.length, data: notices });
  } catch (err) {
    next(err);
  }
};

// @desc    Create notice
// @route   POST /api/v1/notices
// @access  Private (Admin & Teacher)
exports.createNotice = async (req, res, next) => {
  try {
    if (req.user.role === 'student') {
      return res.status(403).json({ success: false, message: 'Students cannot create notices.' });
    }

    const { title, content, category, targetRole, targetClass, isPinned, expiresAt } = req.body;

    // Teachers can only post to their class
    const finalTargetClass = req.user.role === 'teacher' ? req.user.assignedClass : (targetClass || null);

    const notice = await Notice.create({
      title,
      content,
      category: category || 'General',
      targetRole: targetRole || 'all',
      targetClass: finalTargetClass,
      isPinned: isPinned || false,
      expiresAt: expiresAt || null,
      createdBy: req.user.id,
      createdByName: req.user.name,
      createdByRole: req.user.role,
    });

    res.status(201).json({ success: true, data: notice });
  } catch (err) {
    next(err);
  }
};

// @desc    Update notice
// @route   PUT /api/v1/notices/:id
// @access  Private (Admin & notice creator)
exports.updateNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found.' });

    // Only admin or the creator can edit
    if (req.user.role !== 'admin' && String(notice.createdBy) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this notice.' });
    }

    const updated = await Notice.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete notice
// @route   DELETE /api/v1/notices/:id
// @access  Private (Admin & notice creator)
exports.deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found.' });

    if (req.user.role !== 'admin' && String(notice.createdBy) !== String(req.user.id)) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this notice.' });
    }

    await notice.deleteOne();
    res.status(200).json({ success: true, data: {} });
  } catch (err) {
    next(err);
  }
};
