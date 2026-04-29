import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    // Only connect if user is logged in
    if (user) {
      const newSocket = io('http://localhost:5001');
      setSocket(newSocket);

      newSocket.on('connect', () => {
        // If Principal, join PrincipalRoom for alerts
        if (user.role === 'Principal') {
          newSocket.emit('join_room', 'PrincipalRoom');
        }
      });

      return () => newSocket.close();
    }
  }, [user]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
};
