import { Server } from 'socket.io';
import { getClient } from './db.js';

let io;

export function initializeSocket(httpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: 'http://localhost:5173',
            credentials: true
        }
    });

    io.on('connection', (socket) => {
        console.log('Client connected:', socket.id);

        socket.on('disconnect', () => {
            console.log('Client disconnected:', socket.id);
        });
    });

    // Listen to PostgreSQL notifications
    setupDatabaseListener();

    console.log('Socket.IO initialized');
}

async function setupDatabaseListener() {
    try {
        const client = await getClient();

        client.on('notification', (msg) => {
            if (msg.channel === 'dishes_updates') {
                try {
                    const payload = JSON.parse(msg.payload);
                    console.log('Database notification received:', payload);
                    
                    if (io) {
                        io.emit('dish:updated', payload);
                    }
                } catch (error) {
                    console.error('Error parsing notification payload:', error);
                }
            }
        });

        await client.query('LISTEN dishes_updates');
        console.log('Listening to PostgreSQL notifications on dishes_updates channel');

    } catch (error) {
        console.error('Error setting up database listener:', error);
    }
}

export function emitDishUpdate(dish) {
    if (io) {
        io.emit('dish:updated', dish);
    }
}

export { io };