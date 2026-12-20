
const mongoose = require('mongoose');
const os = require('os');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongoServer;

beforeAll(async () => {
  console.log('Starting in-memory MongoDB...');

  mongoServer = await MongoMemoryServer.create();

  console.log('In-memory MongoDB started:', mongoServer.getUri());

  await mongoose.connect(mongoServer.getUri(), {
    runtimeAdapters: {
      os: os,
    },
  });

  console.log('Mongoose connected to in-memory MongoDB.');
}, 120000);

afterEach(async () => {
  if (mongoose.connection.readyState === 1) {
    const collections = mongoose.connection.collections;

    for (const key of Object.keys(collections)) {
      await collections[key].deleteMany({});
    }
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }

  if (mongoServer) {
    await mongoServer.stop();
  }
}, 30000);
