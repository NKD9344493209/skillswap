const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');

async function connectDb() {
  await mongoose.connect(process.env.MONGO_URI_TEST);
  // make sure unique indexes exist before tests rely on them
  for (const name of mongoose.modelNames()) await mongoose.model(name).syncIndexes();
}
async function clearDb() {
  for (const name of mongoose.modelNames()) await mongoose.model(name).deleteMany({});
}
async function closeDb() { await mongoose.disconnect(); }

// register + login a user, return { token, id, auth() header helper }
async function signup(name, email, extra = {}) {
  await request(app).post('/api/auth/register').send({ name, email, password: 'secret123' }).expect(201);
  const login = await request(app).post('/api/auth/login').send({ email, password: 'secret123' }).expect(200);
  const token = login.body.token, id = login.body.user.id;
  const as = () => ({ Authorization: `Bearer ${token}` });
  if (Object.keys(extra).length) await request(app).put('/api/users/me').set(as()).send(extra).expect(200);
  return { token, id, as };
}

module.exports = { app, request, connectDb, clearDb, closeDb, signup };
