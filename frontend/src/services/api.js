import { io } from 'socket.io-client';

const API_BASE_URL = 'http://localhost:3001/api';
const SOCKET_URL = 'http://localhost:3001';

let socket = null;

export async function fetchDishes() {
  const response = await fetch(`${API_BASE_URL}/dishes`);
  if (!response.ok) {
    throw new Error('Failed to fetch dishes');
  }
  return response.json();
}

export async function toggleDishPublish(dishId, isPublished) {
  const body = isPublished !== undefined ? { isPublished } : {};
  
  const response = await fetch(`${API_BASE_URL}/dishes/${dishId}/publish`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error('Failed to update dish');
  }

  return response.json();
}

export async function createDish(dish) {
  const response = await fetch(`${API_BASE_URL}/dishes`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(dish),
  });

  if (!response.ok) {
    throw new Error('Failed to create dish');
  }

  return response.json();
}

export function connectSocket() {
  if (!socket) {
    socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
    });

    socket.on('connect', () => {
      console.log('Socket.IO connected');
    });

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket.IO connection error:', error);
    });
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}

export function onDishUpdate(callback) {
  if (!socket) {
    console.warn('Socket not connected');
    return () => {};
  }

  socket.on('dish:updated', callback);

  return () => {
    socket.off('dish:updated', callback);
  };
}