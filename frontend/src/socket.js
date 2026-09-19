import { io } from 'socket.io-client';
import { API_ORIGIN } from './api';

// One shared WebSocket connection per logged-in session.
// Created lazily the first time a page needs it; closed on logout.
let socket = null;

export function getSocket() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  if (!socket) {
    socket = io(API_ORIGIN, { auth: { token }, transports: ['websocket', 'polling'] });
  }
  return socket;
}

export function closeSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
