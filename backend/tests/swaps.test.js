const { app, request, connectDb, clearDb, closeDb, signup } = require('./helpers');

beforeAll(connectDb);
beforeEach(clearDb);
afterAll(closeDb);

describe('likes, swaps, messages, ratings', () => {
  test('mutual like creates a match and an accepted swap', async () => {
    const a = await signup('Ann', 'a@test.com', { skillsOffered: ['SQL'] });
    const b = await signup('Ben', 'b@test.com', { skillsOffered: ['React'] });

    const first = await request(app).post('/api/likes').set(a.as()).send({ toUser: b.id });
    expect(first.body.match).toBe(false);

    const second = await request(app).post('/api/likes').set(b.as()).send({ toUser: a.id });
    expect(second.body.match).toBe(true);

    const matches = await request(app).get('/api/likes/matches').set(a.as());
    expect(matches.body.map(u => u.name)).toEqual(['Ben']);

    const swaps = await request(app).get('/api/swaps').set(a.as());
    expect(swaps.body.received[0].status).toBe('accepted');   // created by the second liker (Ben)
    expect(swaps.body.received[0].skillOffered).toBe('React');
  });

  test("can't like yourself", async () => {
    const a = await signup('Ann', 'a@test.com');
    const res = await request(app).post('/api/likes').set(a.as()).send({ toUser: a.id });
    expect(res.status).toBe(400);
  });

  test('only the receiver can accept a swap; duplicates are blocked', async () => {
    const a = await signup('Ann', 'a@test.com');
    const b = await signup('Ben', 'b@test.com');
    const swap = await request(app).post('/api/swaps').set(a.as())
      .send({ toUser: b.id, skillOffered: 'SQL', skillWanted: 'React' });
    expect(swap.status).toBe(201);

    const dup = await request(app).post('/api/swaps').set(a.as())
      .send({ toUser: b.id, skillOffered: 'SQL', skillWanted: 'React' });
    expect(dup.status).toBe(409);

    const bySender = await request(app).put(`/api/swaps/${swap.body._id}`).set(a.as()).send({ status: 'accepted' });
    expect(bySender.status).toBe(403);

    const badStatus = await request(app).put(`/api/swaps/${swap.body._id}`).set(b.as()).send({ status: 'maybe' });
    expect(badStatus.status).toBe(400);

    const ok = await request(app).put(`/api/swaps/${swap.body._id}`).set(b.as()).send({ status: 'accepted' });
    expect(ok.body.status).toBe('accepted');
  });

  test('messages are stored and returned in order; empty text rejected', async () => {
    const a = await signup('Ann', 'a@test.com');
    const b = await signup('Ben', 'b@test.com');
    await request(app).post('/api/messages').set(a.as()).send({ toUser: b.id, text: 'hi' }).expect(201);
    await request(app).post('/api/messages').set(b.as()).send({ toUser: a.id, text: 'hello' }).expect(201);
    expect((await request(app).post('/api/messages').set(a.as()).send({ toUser: b.id, text: '   ' })).status).toBe(400);

    const conv = await request(app).get(`/api/messages/${b.id}`).set(a.as());
    expect(conv.body.map(m => m.text)).toEqual(['hi', 'hello']);
  });

  test('ratings require a swap partner and average correctly', async () => {
    const a = await signup('Ann', 'a@test.com');
    const b = await signup('Ben', 'b@test.com');
    const c = await signup('Cal', 'c@test.com');

    // no relationship yet → forbidden
    expect((await request(app).post('/api/ratings').set(a.as()).send({ toUser: b.id, stars: 5 })).status).toBe(403);

    // a ↔ b become a match; c ↔ b via accepted swap
    await request(app).post('/api/likes').set(a.as()).send({ toUser: b.id });
    await request(app).post('/api/likes').set(b.as()).send({ toUser: a.id });
    const swap = await request(app).post('/api/swaps').set(c.as()).send({ toUser: b.id, skillOffered: 'X', skillWanted: 'Y' });
    await request(app).put(`/api/swaps/${swap.body._id}`).set(b.as()).send({ status: 'accepted' });

    expect((await request(app).post('/api/ratings').set(a.as()).send({ toUser: b.id, stars: 5 })).status).toBe(200);
    const second = await request(app).post('/api/ratings').set(c.as()).send({ toUser: b.id, stars: 4, comment: 'Great teacher' });
    expect(second.body).toMatchObject({ rating: 4.5, ratingCount: 2 });

    // re-rating replaces, not adds
    const again = await request(app).post('/api/ratings').set(a.as()).send({ toUser: b.id, stars: 3 });
    expect(again.body).toMatchObject({ rating: 3.5, ratingCount: 2 });

    const profile = await request(app).get('/api/users/me').set(b.as());
    expect(profile.body.rating).toBe(3.5);
    expect(profile.body.ratingCount).toBe(2);

    const list = await request(app).get(`/api/ratings/${b.id}`).set(a.as());
    expect(list.body.reviews).toHaveLength(2);
    expect(list.body.reviews.map(r => r.fromUser.name).sort()).toEqual(['Ann', 'Cal']);

    expect((await request(app).post('/api/ratings').set(a.as()).send({ toUser: b.id, stars: 9 })).status).toBe(400);
  });
});
