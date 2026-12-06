import { io } from 'socket.io-client';
import { TOKEN_KEY } from './api';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

export function getSocket() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  if (!socket) {
    socket = io(SOCKET_URL, {
      autoConnect: false,
      auth: { token },
    });
  } else {
    socket.auth = { token };
  }

  return socket;
}

export function connectSocket() {
  const s = getSocket();
  if (!s) return null;
  if (!s.connected) {
    s.connect();
  }
  return s;
}

export function disconnectSocket() {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
}
