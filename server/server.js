const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const port = process.env.PORT || 5000;

// Mount TestCase API routes under /api/test-cases
app.use('/api/test-cases', require('./routes/testCaseRoutes'));

// Mount Bug API routes under /api/bugs
app.use('/api/bugs', require('./routes/bugRoutes'));

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

module.exports = app;
