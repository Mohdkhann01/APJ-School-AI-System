const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: false, // Optional — only set when student has a login account
  },
  enrollmentNo: {
    type: String,
    required: [true, 'Please add an enrollment number'],
    unique: true,
  },
  firstName: {
    type: String,
    required: [true, 'Please add a first name'],
  },
  lastName: {
    type: String,
    required: [true, 'Please add a last name'],
  },
  dateOfBirth: {
    type: Date,
    required: false,
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other'],
  },
  class: {
    type: String,
    required: [true, 'Please add a class'],
  },
  section: {
    type: String,
    required: [true, 'Please add a section'],
  },
  parentName: {
    type: String,
    required: [true, 'Please add parent name'],
  },
  parentContact: {
    type: String,
    required: [true, 'Please add parent contact number'],
  },
  address: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Student', StudentSchema);
