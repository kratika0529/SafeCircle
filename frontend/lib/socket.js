import { io } from 'socket.io-client';

let socket = null;

// Returns a singleton Socket.io connection authenticated with the JWT token.
export function getSocket(token) {
  if (socket) return socket;
  const url = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';
  socket = io(url, { auth: { token }, autoConnect: true });
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
