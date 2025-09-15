import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    return { socket: null, onlineUsers: new Set() };
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState(new Set());
  const { user } = useAuth();

  useEffect(() => {
    if (user?.uid) {
      try {
        const newSocket = io('http://localhost:5000');
        setSocket(newSocket);

        newSocket.emit('user_connected', user.uid);

        newSocket.on('user_online', (userId) => {
          setOnlineUsers(prev => new Set([...prev, userId]));
        });

        newSocket.on('user_offline', (userId) => {
          setOnlineUsers(prev => {
            const updated = new Set(prev);
            updated.delete(userId);
            return updated;
          });
        });

        return () => {
          newSocket.close();
        };
      } catch (error) {
        console.error('Socket connection error:', error);
      }
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};