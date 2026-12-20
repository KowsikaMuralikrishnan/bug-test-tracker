const mongoose = require('mongoose');

const TestCaseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  module: {
    type: String,
    trim: true,
  },
  steps: [
    {
      type: String,
      required: true,
      trim: true,
    },
  ],
  expectedResult: {
    type: String,
    trim: true,
  },
  actualResult: {
    type: String,
    trim: true,
  },
  status: {
    type: String,
    enum: ['Not Run', 'Passed', 'Failed'],
    default: 'Not Run',
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium',
  },
}, { timestamps: true });

module.exports = mongoose.model('TestCase', TestCaseSchema);