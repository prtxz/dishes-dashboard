import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import dotenv from 'dotenv';
import dishesRouter from './routes/dishes.js';
import { initializeSocket } from './socket.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);

const PORT = process.env.BACKEND_PORT || 3001;

// Middleware
app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// Routes
app.use('/api/dishes', dishesRouter);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Initialize Socket.IO
initializeSocket(httpServer);

httpServer.listen(PORT, () => {
    console.log(`Backend server running on http://localhost:${PORT}`);
});