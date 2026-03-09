import { useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './useAuth';

let socketInstance = null;

export const useSocket = () => {
  const { token } = useAuth();
  const socketRef = useRef(null);

  useEffect(() => {
    if (!token) return;

    if (!socketInstance) {
      socketInstance = io('http://localhost:5000', {
        auth: { token },
        withCredentials: true,
      });

      socketInstance.on('connect', () => {
        console.log('🔌 WebSocket connected');
      });

      socketInstance.on('disconnect', () => {
        console.log('🔌 WebSocket disconnected');
        socketInstance = null;
      });
    }

    socketRef.current = socketInstance;

    return () => {
      // Don't disconnect on component unmount — keep singleton alive
    };
  }, [token]);

  return socketRef.current;
};
