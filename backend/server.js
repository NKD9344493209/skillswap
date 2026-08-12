const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// middleware
app.use(cors());            // allow frontend to call this API
app.use(express.json());    // read JSON request bodies
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/swaps', require('./routes/swaps'));
app.use('/api/likes', require('./routes/likes'));
app.use('/api/messages', require('./routes/messages'));
// test route
app.get('/', (req, res) => {
  res.send('SkillSwap API is running');
});

// connect to MongoDB, then start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(5000, () => console.log('Server running on port 5000'));
  })
  .catch((err) => console.log('DB connection error:', err));