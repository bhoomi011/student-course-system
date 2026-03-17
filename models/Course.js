const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  courseName: {
    type: String,
    required: [true, 'Course name is required'],
    trim: true
  },
  courseCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  instructor: {
    type: String,
    required: [true, 'Instructor name is required'],
    trim: true
  },
  schedule: {
    type: String,
    required: [true, 'Schedule is required'],
    trim: true
  },
  credits: {
    type: Number,
    required: [true, 'Credits are required'],
    min: 1,
    max: 6
  },
  description: {
    type: String,
    trim: true,
    default: 'No description available.'
  },
  capacity: {
    type: Number,
    default: 30
  },
  enrolled: {
    type: Number,
    default: 0
  },
  category: {
    type: String,
    enum: ['Computer Science', 'Mathematics', 'Science', 'Arts', 'Business', 'Engineering'],
    default: 'Computer Science'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Course', courseSchema);
