
const request = require('supertest');
const app = require('../app');

describe('Test Case API', () => {
  let testCaseId;

  const testCaseData = {
    title: 'Verify Login Functionality',
    description: 'Check whether a registered user can log in.',
    module: 'Authentication',
    steps: [
      'Open the application',
      'Enter valid credentials',
      'Click Login',
    ],
    expectedResult: 'User should log in successfully.',
    actualResult: 'User logged in successfully.',
    status: 'Passed',
    priority: 'High',
  };

  // Create a fresh test case before every test
  beforeEach(async () => {
    const response = await request(app)
      .post('/api/test-cases')
      .send(testCaseData);

    expect(response.statusCode).toBe(201);

    testCaseId = response.body.data._id;
  });

  test('GET /api/test-cases - should return all test cases', async () => {
    const response = await request(app)
      .get('/api/test-cases');

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('POST /api/test-cases - should create a test case', async () => {
    const response = await request(app)
      .post('/api/test-cases')
      .send(testCaseData);

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty('data');
    expect(response.body.data.title).toBe(testCaseData.title);
    expect(response.body.data.module).toBe(testCaseData.module);
    expect(response.body.data.status).toBe('Passed');
  });

  test('GET /api/test-cases/:id - should return a test case by ID', async () => {
    const response = await request(app)
      .get(`/api/test-cases/${testCaseId}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data._id).toBe(testCaseId);
    expect(response.body.data.title).toBe(testCaseData.title);
  });

  test('PUT /api/test-cases/:id - should update a test case', async () => {
    const response = await request(app)
      .put(`/api/test-cases/${testCaseId}`)
      .send({
        status: 'Failed',
        actualResult: 'Login button is not responding.',
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.status).toBe('Failed');
    expect(response.body.data.actualResult)
      .toBe('Login button is not responding.');

    expect(response.body.data.title).toBe(testCaseData.title);
  });

  test('DELETE /api/test-cases/:id - should delete a test case', async () => {
    const response = await request(app)
      .delete(`/api/test-cases/${testCaseId}`);

    expect(response.statusCode).toBe(204);
  });

  test('GET /api/test-cases/:id - should return 404 for deleted test case', async () => {
    await request(app)
      .delete(`/api/test-cases/${testCaseId}`);

    const response = await request(app)
      .get(`/api/test-cases/${testCaseId}`);

    expect(response.statusCode).toBe(404);
  });


  test('GET /api/test-cases/:id - should return 400 for invalid ID', async () => {
    const response = await request(app)
      .get('/api/test-cases/invalid-id');

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('Invalid test case ID');
  });

  test('GET /api/test-cases/:id - should return 404 for non-existing test case', async () => {
    const response = await request(app)
      .get('/api/test-cases/507f1f77bcf86cd799439011');

    expect(response.statusCode).toBe(404);
  });

  test('POST /api/test-cases - should reject missing required fields', async () => {
    const response = await request(app)
      .post('/api/test-cases')
      .send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('Validation failed');
    expect(response.body.details.length).toBeGreaterThan(0);
  });

  test('POST /api/test-cases - should reject invalid status', async () => {
    const response = await request(app)
      .post('/api/test-cases')
      .send({
        ...testCaseData,
        status: 'Pending',
      });

    expect(response.statusCode).toBe(400);
  });

  test('POST /api/test-cases - should reject empty steps', async () => {
    const response = await request(app)
      .post('/api/test-cases')
      .send({
        ...testCaseData,
        steps: [],
      });

    expect(response.statusCode).toBe(400);
  });

  test('PUT /api/test-cases/:id - should reject invalid ID', async () => {
    const response = await request(app)
      .put('/api/test-cases/invalid-id')
      .send({ status: 'Failed' });

    expect(response.statusCode).toBe(400);
  });

  test('PUT /api/test-cases/:id - should return 404 for non-existing test case', async () => {
    const response = await request(app)
      .put('/api/test-cases/507f1f77bcf86cd799439011')
      .send({ status: 'Failed' });

    expect(response.statusCode).toBe(404);
  });

  test('PUT /api/test-cases/:id - should reject empty update', async () => {
    const response = await request(app)
      .put(`/api/test-cases/${testCaseId}`)
      .send({});

    expect(response.statusCode).toBe(400);
  });

  test('PUT /api/test-cases/:id - should reject invalid priority', async () => {
    const response = await request(app)
      .put(`/api/test-cases/${testCaseId}`)
      .send({ priority: 'Urgent' });

    expect(response.statusCode).toBe(400);
  });

  test('PUT /api/test-cases/:id - should reject empty title', async () => {
    const response = await request(app)
      .put(`/api/test-cases/${testCaseId}`)
      .send({ title: '   ' });

    expect(response.statusCode).toBe(400);
  });

  test('DELETE /api/test-cases/:id - should reject invalid ID', async () => {
    const response = await request(app)
      .delete('/api/test-cases/invalid-id');

    expect(response.statusCode).toBe(400);
  });

  test('DELETE /api/test-cases/:id - should return 404 for non-existing test case', async () => {
    const response = await request(app)
      .delete('/api/test-cases/507f1f77bcf86cd799439011');

    expect(response.statusCode).toBe(404);
  });

});
