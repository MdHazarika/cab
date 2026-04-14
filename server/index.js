const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config();

const pool = require('./config/database');
const initializeDatabase = require('./config/initDb');
const errorHandler = require('./middleware/errorHandler');
const setupSocket = require('./socket/socketHandler');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customer');
const driverRoutes = require('./routes/driver');
const adminRoutes = require('./routes/admin');
const managingTeamRoutes = require('./routes/managingTeam');

app.use('/api/auth', authRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/driver', driverRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/managing-team', managingTeamRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'CABevo server is running' });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;

initializeDatabase().then(() => {
  setupSocket(io, pool);

  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}).catch((error) => {
  console.error('Failed to initialize database:', error);
  process.exit(1);
});

module.exports = { app, io };
