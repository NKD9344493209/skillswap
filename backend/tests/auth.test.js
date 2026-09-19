const { app, request, connectDb, clearDb, closeDb, signup } = require('./helpers');

beforeAll(connectDb);
beforeEach(clearDb);
afterAll(closeDb);

describe('auth', () => {
  test('registers, logs in and returns a JWT', async () => {
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Priya', email: 'priya@test.com', password: 'secret123' });
    expect(res.status).toBe(201);

    const login = await request(app).post('/api/auth/login')
      .send({ email: 'priya@test.com', password: 'secret123' });
    expect(login.status).toBe(200);
    expect(login.body.token).toBeDefined();
    expect(login.body.user.name).toBe('Priya');
  });

  test('rejects duplicate email', async () => {
    await signup('Ann', 'dup@test.com');
    const res = await request(app).post('/api/auth/register')
      .send({ name: 'Bob', email: 'dup@test.com', password: 'secret123' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/already registered/i);
  });

  test('validates input', async () => {
    const short = await request(app).post('/api/auth/register')
      .send({ name: 'Al', email: 'not-an-email', password: '123' });
    expect(short.status).toBe(400);
    expect(short.body.message).toBeDefined();
  });

  test('wrong password is rejected without leaking which field failed', async () => {
    await signup('Ann', 'a@test.com');
    const res = await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'wrong-pass' });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Invalid email or password');
  });

  test('protected routes need a valid token', async () => {
    expect((await request(app).get('/api/users/me')).status).toBe(401);
    expect((await request(app).get('/api/users/me').set('Authorization', 'Bearer nope')).status).toBe(401);
  });

  test('health endpoint is public', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});
