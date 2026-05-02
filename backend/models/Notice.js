const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Notice title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  content: {
    type: String,
    required: [true, 'Notice content is required'],
    trim: true,
  },
  category: {
    type: String,
    enum: ['General', 'Exam', 'Holiday', 'Fee', 'Event', 'Urgent', 'Homework'],
    default: 'General',
  },
  targetRole: {
    type: String,
    enum: ['all', 'student', 'teacher'],
    default: 'all',
  },
  targetClass: {
    type: String,
    default: null, // null = all classes, '6' = only class 6
  },
  createdBy: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true,
  },
  createdByName: { type: String },
  createdByRole: { type: String },
  isPinned: { type: Boolean, default: false },
  expiresAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

// Auto-expire index
NoticeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0, sparse: true });

module.exports = mongoose.model('Notice', NoticeSchema);
