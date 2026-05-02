const mongoose = require('mongoose');

const ResultSchema = new mongoose.Schema({
  studentId: {
    type: mongoose.Schema.ObjectId,
    ref: 'Student',
    required: true,
  },
  examType: {
    type: String,
    required: [true, 'Please specify exam type (e.g., Mid-term, Final)'],
  },
  academicYear: {
    type: String,
    required: true,
  },
  subjects: [
    {
      subjectName: {
        type: String,
        required: true,
      },
      marksObtained: {
        type: Number,
        required: true,
      },
      totalMarks: {
        type: Number,
        required: true,
      },
      grade: {
        type: String,
      }
    }
  ],
  totalMarksObtained: {
    type: Number,
  },
  maximumMarks: {
    type: Number,
  },
  percentage: {
    type: Number,
  },
  overallGrade: {
    type: String,
  },
  remarks: {
    type: String,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Auto-calculate totals and percentage before saving
ResultSchema.pre('save', function () {
  let obtained = 0;
  let max = 0;

  if (this.subjects && this.subjects.length > 0) {
    this.subjects.forEach(sub => {
      obtained += sub.marksObtained;
      max += sub.totalMarks;

      // Calculate individual grade
      const subPercent = (sub.marksObtained / sub.totalMarks) * 100;
      if (subPercent >= 90) sub.grade = 'A+';
      else if (subPercent >= 80) sub.grade = 'A';
      else if (subPercent >= 70) sub.grade = 'B';
      else if (subPercent >= 60) sub.grade = 'C';
      else if (subPercent >= 50) sub.grade = 'D';
      else sub.grade = 'F';
    });

    this.totalMarksObtained = obtained;
    this.maximumMarks = max;
    this.percentage = parseFloat(((obtained / max) * 100).toFixed(2));

    if (this.percentage >= 90) this.overallGrade = 'A+';
    else if (this.percentage >= 80) this.overallGrade = 'A';
    else if (this.percentage >= 70) this.overallGrade = 'B';
    else if (this.percentage >= 60) this.overallGrade = 'C';
    else if (this.percentage >= 50) this.overallGrade = 'D';
    else this.overallGrade = 'F';
  }
});

module.exports = mongoose.model('Result', ResultSchema);
