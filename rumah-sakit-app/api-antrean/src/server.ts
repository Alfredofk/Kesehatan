import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server } from 'socket.io';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import authRoutes from './routes/auth';
import profileRoutes from './routes/profile';
import consultationRoutes from './routes/consultation';
import prescriptionRoutes from './routes/prescription';
import chatRoutes from './routes/chat';
import paymentRoutes from './routes/payment';
import pharmacyRoutes from './routes/pharmacy';
import dataRoutes from './routes/data';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Security & Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per windowMs (Development)
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(limiter);

app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/consultation', consultationRoutes);
app.use('/api/prescription', prescriptionRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/data', dataRoutes);

// Socket.io Real-time Chat
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  // Mobile App events
  socket.on('join_consultation', (consultationId) => {
    socket.join(consultationId);
    console.log(`[Mobile] User joined room: ${consultationId}`);
  });

  socket.on('send_message', (data) => {
    // Broadcast ke semua di room (termasuk admin portal)
    socket.to(data.consultationId).emit('receive_message', data);
    // Emit ke admin portal format
    socket.to(data.consultationId).emit('receiveMessage', data);
  });

  // Admin Portal events
  socket.on('joinRoom', (consultationId) => {
    socket.join(consultationId);
    console.log(`[Admin] Doctor joined room: ${consultationId}`);
  });

  socket.on('sendMessage', (data) => {
    // Broadcast ke semua di room (termasuk mobile app)
    socket.to(data.consultationId).emit('receiveMessage', data);
    // Emit ke mobile format
    socket.to(data.consultationId).emit('receive_message', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;

httpServer.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
