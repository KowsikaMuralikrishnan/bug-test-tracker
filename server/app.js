
const express = require('express');
const cors = require('cors');

require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

// Test Case API
app.use('/api/test-cases', require('./routes/testCaseRoutes'));

// Bug API
app.use('/api/bugs', require('./routes/bugRoutes'));

module.exports = app;
