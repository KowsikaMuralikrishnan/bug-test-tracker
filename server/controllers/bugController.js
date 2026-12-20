const mongoose = require('mongoose');
const Bug = require('../models/Bug');

// Validate a MongoDB id; returns true if valid
function isValidId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

// Validate status and priority values; returns list of errors
function validateEnumFields(data, errors) {
  if (data.status !== undefined && !['Open', 'In Progress', 'Resolved', 'Closed'].includes(data.status)) {
    errors.push('status must be one of: Open, In Progress, Resolved, Closed');
  }
  if (data.priority !== undefined && !['Low', 'Medium', 'High'].includes(data.priority)) {
    errors.push('priority must be one of: Low, Medium, High');
  }
}

// Validate severity enum when provided
function validateSeverity(severity) {
  const errors = [];
  if (severity !== undefined && !['Low', 'Medium', 'High', 'Critical'].includes(severity)) {
    errors.push('severity must be one of: Low, Medium, High, Critical');
  }
  return errors;
}

// Validate stepsToReproduce array when provided
function validateStepsToReproduce(steps) {
  const errors = [];
  if (!Array.isArray(steps)) {
    errors.push('stepsToReproduce must be an array');
    return errors;
  }
  if (steps.length === 0) {
    errors.push('stepsToReproduce must not be empty');
  }
  steps.forEach((step, index) => {
    if (typeof step !== 'string' || step.trim() === '') {
      errors.push(`step at index ${index} must be a non-empty string`);
    }
  });
  return errors;
}

// Helper: validate required fields for create
function validateCreate(data) {
  const errors = [];
  if (!data || typeof data.title !== 'string' || data.title.trim() === '') {
    errors.push('title is required and must be a non-empty string');
  }
  if (!data.description || typeof data.description !== 'string' || data.description.trim() === '') {
    errors.push('description is required and must be a non-empty string');
  }
  if (!Array.isArray(data.stepsToReproduce) || data.stepsToReproduce.length === 0) {
    errors.push('stepsToReproduce is required and must be a non-empty array of strings');
  } else {
    validateStepsToReproduce(data.stepsToReproduce).forEach((e) => errors.push(e));
  }
  validateEnumFields(data, errors);
  return errors;
}

// GET /api/bugs — get all bugs
async function getAllBugs(req, res) {
  try {
    const bugs = await Bug.find();
    res.json({ data: bugs });
  } catch (err) {
    console.error('Error fetching all bugs:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /api/bugs/:id — get a bug by ID
async function getBugById(req, res) {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid bug ID' });
  }
  try {
    const bug = await Bug.findById(id);
    if (!bug) {
      return res.status(404).json({ error: 'Bug not found' });
    }
    res.json({ data: bug });
  } catch (err) {
    console.error('Error fetching bug by id:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /api/bugs — create a bug
async function createBug(req, res) {
  const body = req.body || {};
  try {
    const errors = validateCreate(body);
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }
    const { title, description, stepsToReproduce, expectedResult, actualResult, severity, priority, status } = body;

    const bug = new Bug({
      title,
      description,
      stepsToReproduce,
      expectedResult,
      actualResult,
      severity,
      priority,
      status,
    });

    const saved = await bug.save();
    res.status(201).json({ data: saved });
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation failed',
        details: Object.values(err.errors).map((e) => e.message),
      });
    }
    console.error('Error creating bug:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /api/bugs/:id — update a bug
async function updateBug(req, res) {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid bug ID' });
  }

  const body = req.body || {};

  try {
    const bug = await Bug.findById(id);
    if (!bug) {
      return res.status(404).json({ error: 'Bug not found' });
    }

    // Only update fields present in the request body
    const updates = {};
    const allowed = ['title', 'description', 'stepsToReproduce', 'expectedResult', 'actualResult', 'severity', 'priority', 'status'];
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
    if (updates.stepsToReproduce !== undefined) {
      validateStepsToReproduce(updates.stepsToReproduce).forEach((e) => errors.push('stepsToReproduce: ' + e));
    }
    if (errors.length > 0) {
      return res.status(400).json({ error: 'Validation failed', details: errors });
    }

    const updated = await Bug.findByIdAndUpdate(id, updates, { new: true, runValidators: true });
    if (!updated) {
      return res.status(404).json({ error: 'Bug not found' });
    }
    res.json({ data: updated });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ error: 'Invalid bug ID' });
    }
    if (err.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Validation failed',
        details: Object.values(err.errors).map((e) => e.message),
      });
    }
    console.error('Error updating bug:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// DELETE /api/bugs/:id — delete a bug
async function deleteBug(req, res) {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ error: 'Invalid bug ID' });
  }
  try {
    const bug = await Bug.findByIdAndDelete(id);
    if (!bug) {
      return res.status(404).json({ error: 'Bug not found' });
    }
    res.status(204).end();
  } catch (err) {
    console.error('Error deleting bug:', err.message);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  getAllBugs,
  getBugById,
  createBug,
  updateBug,
  deleteBug,
};
