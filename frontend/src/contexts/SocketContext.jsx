import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { SocketContext } from './socket-context';

export const SocketProvider = ({ children }) => {
    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        // Conectar ao servidor Socket.IO
        const newSocket = io('http://localhost:3002', {
            autoConnect: false // Não conectar automaticamente
        });

        // Listeners para eventos de conexão
        newSocket.on('connect', () => {
            console.log('Conectado ao servidor:', newSocket.id);
            setConnected(true);
        });

        newSocket.on('disconnect', () => {
            console.log('Desconectado do servidor');
            setConnected(false);
        });

        newSocket.on('error', (error) => {
            console.error('Erro no socket:', error);
        });

        setSocket(newSocket);

        // Cleanup na desmontagem
        return () => {
            newSocket.close();
        };
    }, []);

    const connectSocket = () => {
        if (socket && !connected) {
            socket.connect();
        }
    };

    const disconnectSocket = () => {
        if (socket && connected) {
            socket.disconnect();
        }
    };

    const value = {
        socket,
        connected,
        connectSocket,
        disconnectSocket
    };

    return (
        <SocketContext.Provider value={value}>
            {children}
        </SocketContext.Provider>
    );
};
