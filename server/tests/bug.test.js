
const request = require('supertest');
const app = require('../app');

describe('Bug API', () => {
  let bugId;

  const bugData = {
    title: 'Login button not responding',
    description: 'The login button does not respond when clicked.',
    stepsToReproduce: [
      'Open the application',
      'Enter valid credentials',
      'Click the Login button',
    ],
    expectedResult: 'User should log in successfully.',
    actualResult: 'Nothing happens after clicking Login.',
    severity: 'High',
    priority: 'High',
    status: 'Open',
  };

  // Create a fresh bug before every test
  beforeEach(async () => {
    const response = await request(app)
      .post('/api/bugs')
      .send(bugData);

    expect(response.statusCode).toBe(201);

    bugId = response.body.data._id;
  });

  test('GET /api/bugs - should return all bugs', async () => {
    const response = await request(app)
      .get('/api/bugs');

    expect(response.statusCode).toBe(200);
    expect(response.body).toHaveProperty('data');
    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test('POST /api/bugs - should create a bug', async () => {
    const response = await request(app)
      .post('/api/bugs')
      .send(bugData);

    expect(response.statusCode).toBe(201);
    expect(response.body).toHaveProperty('data');
    expect(response.body.data.title).toBe(bugData.title);
    expect(response.body.data.severity).toBe('High');
    expect(response.body.data.status).toBe('Open');
  });

  test('GET /api/bugs/:id - should return a bug by ID', async () => {
    const response = await request(app)
      .get(`/api/bugs/${bugId}`);

    expect(response.statusCode).toBe(200);
    expect(response.body.data._id).toBe(bugId);
    expect(response.body.data.title).toBe(bugData.title);
  });

  test('PUT /api/bugs/:id - should update a bug', async () => {
    const response = await request(app)
      .put(`/api/bugs/${bugId}`)
      .send({
        status: 'In Progress',
        priority: 'Medium',
      });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.status).toBe('In Progress');
    expect(response.body.data.priority).toBe('Medium');
    expect(response.body.data.title).toBe(bugData.title);
  });

  test('DELETE /api/bugs/:id - should delete a bug', async () => {
    const response = await request(app)
      .delete(`/api/bugs/${bugId}`);

    expect(response.statusCode).toBe(204);
  });

  test('GET /api/bugs/:id - should return 404 for deleted bug', async () => {
    await request(app)
      .delete(`/api/bugs/${bugId}`);

    const response = await request(app)
      .get(`/api/bugs/${bugId}`);

    expect(response.statusCode).toBe(404);
  });


  test('GET /api/bugs/:id - should return 400 for invalid ID', async () => {
    const response = await request(app).get('/api/bugs/invalid-id');

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('Invalid bug ID');
  });

  test('GET /api/bugs/:id - should return 404 for non-existing bug', async () => {
    const response = await request(app)
      .get('/api/bugs/507f1f77bcf86cd799439011');

    expect(response.statusCode).toBe(404);
  });

  test('POST /api/bugs - should reject missing required fields', async () => {
    const response = await request(app)
      .post('/api/bugs')
      .send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('Validation failed');
    expect(response.body.details.length).toBeGreaterThan(0);
  });

  test('POST /api/bugs - should reject invalid severity', async () => {
    const response = await request(app)
      .post('/api/bugs')
      .send({
        ...bugData,
        severity: 'Urgent',
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });

  test('PUT /api/bugs/:id - should reject invalid ID', async () => {
    const response = await request(app)
      .put('/api/bugs/invalid-id')
      .send({ status: 'Resolved' });

    expect(response.statusCode).toBe(400);
  });

  test('PUT /api/bugs/:id - should return 404 for non-existing bug', async () => {
    const response = await request(app)
      .put('/api/bugs/507f1f77bcf86cd799439011')
      .send({ status: 'Resolved' });

    expect(response.statusCode).toBe(404);
  });

  test('PUT /api/bugs/:id - should reject empty update', async () => {
    const response = await request(app)
      .put(`/api/bugs/${bugId}`)
      .send({});

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('No valid fields provided for update');
  });

  test('PUT /api/bugs/:id - should reject invalid status', async () => {
    const response = await request(app)
      .put(`/api/bugs/${bugId}`)
      .send({ status: 'Pending' });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });

  test('PUT /api/bugs/:id - should reject empty title', async () => {
    const response = await request(app)
      .put(`/api/bugs/${bugId}`)
      .send({ title: '   ' });

    expect(response.statusCode).toBe(400);
    expect(response.body.error).toBe('Validation failed');
  });

  test('DELETE /api/bugs/:id - should reject invalid ID', async () => {
    const response = await request(app)
      .delete('/api/bugs/invalid-id');

    expect(response.statusCode).toBe(400);
  });

  test('DELETE /api/bugs/:id - should return 404 for non-existing bug', async () => {
    const response = await request(app)
      .delete('/api/bugs/507f1f77bcf86cd799439011');

    expect(response.statusCode).toBe(404);
  });

});
