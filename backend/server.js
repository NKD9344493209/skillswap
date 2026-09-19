const http = require('http');
const mongoose = require('mongoose');
require('dotenv').config();

const app = require('./app');
const { initSocket } = require('./socket');

const PORT = process.env.PORT || 5000;

// connect to MongoDB, then start the HTTP + WebSocket server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    const server = http.createServer(app);
    initSocket(server);
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => console.log('DB connection error:', err));
