// Express application (no listening here — see server.js).
// Kept separate so tests can import the app without starting a server.
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const app = express();

// ---- middleware ----
app.use(helmet());            // sensible security headers
app.use(cors());              // allow the frontend (Vercel) to call this API
app.use(express.json({ limit: '100kb' }));

// ---- routes ----
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/swaps', require('./routes/swaps'));
app.use('/api/likes', require('./routes/likes'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/ratings', require('./routes/ratings'));

// health check (used by the frontend's "waking up" state and by Render)
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));
app.get('/', (req, res) => res.send('SkillSwap API is running'));

// ---- 404 + error handler (Express 5 forwards async errors here automatically) ----
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'Duplicate entry' });
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

module.exports = app;
