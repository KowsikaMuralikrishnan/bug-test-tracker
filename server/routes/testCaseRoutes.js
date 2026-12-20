const express = require('express');
const router = express.Router();
const {
  getAllTestCases,
  getTestCaseById,
  createTestCase,
  updateTestCase,
  deleteTestCase,
} = require('../controllers/testCaseController');

router.use(express.json());

router.get('/', getAllTestCases);
router.get('/:id', getTestCaseById);
router.post('/', createTestCase);
router.put('/:id', updateTestCase);
router.delete('/:id', deleteTestCase);

module.exports = router;