const mongoose = require('mongoose');
const TestCase = require('../models/TestCase');

// Validate a MongoDB id; returns true if valid
function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Validate status and priority values; returns list of errors
function validateEnumFields(data, errors) {
  if (data.status !== undefined && !['Not Run', 'Passed', 'Failed'].includes(data.status)) {
    errors.push('status must be one of: Not Run, Passed, Failed');
  }
  if (data.priority !== undefined && !['Low', 'Medium', 'High'].includes(data.priority)) {
    errors.push('priority must be one of: Low, Medium, High');
  }
}

// Validate an array of steps when provided; returns list of errors
function validateSteps(steps) {
  const errors = [];
  if (!Array.isArray(steps)) {
    errors.push('steps must be an array');
    return errors;
  }
  if (steps.length === 0) {
    errors.push('steps must not be empty');
  }
  steps.forEach((step, index) => {
    if (typeof step !== 'string' || step.trim() === '') {
      errors.push(`step at index ${index} must be a non-empty string`);
    }
  });
  return errors;
}

// Validate required fields for create
function validateCreate(data) {
  const errors = [];
  if (!data || typeof data.title !== 'string' || data.title.trim() === '') {
    errors.push('title is required and must be a non-empty string');
  }
  if (!Array.isArray(data.steps) || data.steps.length === 0) {
    errors.push('steps is required and must be a non-empty array of strings');
  } else {
    validateSteps(data.steps).forEach((e) => errors.push(e));
  }
  if (data.status !== undefined && !['Not Run', 'Passed', 'Failed'].includes(data.status)) {
    errors.push('status must be one of: Not Run, Passed, Failed');
  }
  if (data.priority !== undefined && !['Low', 'Medium', 'High'].includes(data.priority)) {
    errors.push('priority must be one of: Low, Medium, High');
  }
  return errors;
}

// GET /api/test-cases — get all test cases
async function getAllTestCases(req, res) {
  try {
    const cases = await TestCase.find();
    res.json({ data: cases });
  } catch (err) {
    console.error('Error fetching all test cases:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/test-cases/:id — get a test case by ID
async function getTestCaseById(req, res) {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid test case ID' });
  }
  try {
    const testCase = await TestCase.findById(id);
    if (!testCase) {
      return res.status(404).json({ error: 'Test case not found' });
    }
    res.json({ data: testCase });
  } catch (err) {
    console.error('Error fetching test case by id:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /api/test-cases — create a test case
async function createTestCase(req, res) {
  const body = req.body || {};
  try {
    const errors = validateCreate(body);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    const { title, description, module, steps, expectedResult, actualResult, status, priority } = body;

    const testCase = new TestCase({
      title,
      description,
      module,
      steps,
      expectedResult,
      actualResult,
      status,
      priority,
    });

    const saved = await testCase.save();
    res.status(201).json({ data: saved });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation failed',
        details: Object.values(err.errors).map((e) => e.message),
      });
    }
    console.error('Error creating test case:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /api/test-cases/:id — update a test case
async function updateTestCase(req, res) {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid test case ID' });
  }

  const body = req.body || {};

  try {
    const testCase = await TestCase.findById(id);
    if (!testCase) {
      return res.status(404).json({ error: 'Test case not found' });
    }

    // Only update fields present in the request body
    const updates = {};
    const allowed = ['title', 'description', 'module', 'steps', 'expectedResult', 'actualResult', 'status', 'priority'];
    for (const key of allowed) {
      if (body[key] !== undefined) {
        updates[key] = body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'No valid fields provided for update' });
    }

    const errors = [];
    validateEnumFields(updates, errors);
    if (updates.title !== undefined && (typeof updates.title !== 'string' || updates.title.trim() === '')) {
      errors.push('title must be a non-empty string');
    }
    // Validate steps only when steps is explicitly part of the update
    if (updates.steps !== undefined) {
      validateSteps(updates.steps).forEach((e) => errors.push('steps: ' + e));
    }
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const updated = await TestCase.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ error: 'Test case not found' });
    }
    res.json({ data: updated });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid test case ID' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation failed',
        details: Object.values(err.errors).map((e) => e.message),
      });
    }
    console.error('Error updating test case:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// DELETE /api/test-cases/:id — delete a test case
async function deleteTestCase(req, res) {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid test case ID' });
  }
  try {
    const testCase = await TestCase.findByIdAndDelete(id);
    if (!testCase) {
      return res.status(404).json({ error: 'Test case not found' });
    }
    res.status(204).end();
  } catch (err) {
    console.error('Error deleting test case:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  getAllTestCases,
  getTestCaseById,
  createTestCase,
  updateTestCase,
  deleteTestCase,
};
