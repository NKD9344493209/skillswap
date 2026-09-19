const { app, request, connectDb, clearDb, closeDb, signup } = require('./helpers');

beforeAll(connectDb);
beforeEach(clearDb);
afterAll(closeDb);

describe('profile + matching', () => {
  test('profile update cleans and de-duplicates skills', async () => {
    const me = await signup('Me', 'me@test.com');
    const res = await request(app).put('/api/users/me').set(me.as())
      .send({ headline: 'Hi', bio: 'Bio', skillsOffered: [' React ', 'react', '', 'SQL'], skillsWanted: 'Guitar, Guitar ,Photography' });
    expect(res.status).toBe(200);
    expect(res.body.skillsOffered).toEqual(['React', 'SQL']);
    expect(res.body.skillsWanted).toEqual(['Guitar', 'Photography']);
  });

  test('matches rank two-way (mutual) partners first and flag them', async () => {
    const me = await signup('Me', 'me@test.com', { skillsOffered: ['SQL'], skillsWanted: ['React', 'Guitar'] });
    await signup('OneWay', 'one@test.com', { skillsOffered: ['Guitar'], skillsWanted: ['Cooking'] });
    await signup('Mutual', 'mut@test.com', { skillsOffered: ['React'], skillsWanted: ['SQL'] });
    await signup('NoMatch', 'no@test.com', { skillsOffered: ['Figma'], skillsWanted: ['SQL'] });

    const res = await request(app).get('/api/users/matches').set(me.as());
    expect(res.status).toBe(200);
    expect(res.body.map(m => m.user.name)).toEqual(['Mutual', 'OneWay']);
    expect(res.body[0].mutual).toBe(true);
    expect(res.body[0].score).toBe(3);        // 1 they-teach-me + 2×1 i-teach-them
    expect(res.body[1].mutual).toBe(false);
    expect(res.body[1].theyTeachMe).toEqual(['Guitar']);
  });

  test('search is case-insensitive and excludes me', async () => {
    const me = await signup('Me', 'me@test.com', { skillsOffered: ['Guitar'] });
    await signup('Karthik', 'k@test.com', { skillsOffered: ['guitar', 'Music'] });
    const res = await request(app).get('/api/users/search?skill=GUIT').set(me.as());
    expect(res.body.map(u => u.name)).toEqual(['Karthik']);
  });

  test('discover deck excludes people I liked or passed, and falls back to everyone', async () => {
    const me = await signup('Me', 'me@test.com', { skillsOffered: ['SQL'], skillsWanted: ['React'] });
    const a = await signup('Ann', 'a@test.com', { skillsOffered: ['React'] });
    const b = await signup('Ben', 'b@test.com', { skillsOffered: ['React'] });
    const c = await signup('Cal', 'c@test.com', { skillsOffered: ['Figma'] });

    let deck = await request(app).get('/api/users/discover').set(me.as());
    expect(deck.body.map(u => u.name).sort()).toEqual(['Ann', 'Ben']);   // smart matches only
    expect(deck.body[0].theyTeachMe).toEqual(['React']);

    await request(app).post('/api/likes').set(me.as()).send({ toUser: a.id }).expect(200);
    await request(app).post('/api/likes/pass').set(me.as()).send({ toUser: b.id }).expect(200);

    deck = await request(app).get('/api/users/discover').set(me.as());
    expect(deck.body.map(u => u.name)).toEqual(['Cal']);                // fallback to everyone left
    expect(deck.body.some(u => u.password)).toBe(false);              // never leaks hashes
    expect(c.id).toBeDefined();
  });
});
