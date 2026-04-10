require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:5173', methods: ['GET', 'POST'] }
});

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/prescriptions', require('./routes/prescriptions'));
app.use('/api/medicines', require('./routes/medicines'));
app.use('/api/bills', require('./routes/bills'));
app.use('/api/admin', require('./routes/admin'));

app.get('/', (req, res) => res.json({ message: '🏥 Riya Hospital API Running' }));

// Socket.io
const onlineUsers = new Map();
io.on('connection', (socket) => {
  console.log('🔌 User connected:', socket.id);
  socket.on('join', (userId) => {
    onlineUsers.set(userId, socket.id);
    socket.join(userId);
  });
  socket.on('send_message', (data) => {
    io.to(data.to).emit('receive_message', data);
  });
  socket.on('appointment_update', (data) => {
    io.to(data.patientId).emit('appointment_status', data);
  });
  socket.on('disconnect', () => {
    onlineUsers.forEach((v, k) => { if (v === socket.id) onlineUsers.delete(k); });
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
