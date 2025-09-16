import { useContext } from 'react';
import { SocketContext } from '../contexts/socket-context';

// Hook personalizado para usar o socket
export const useSocket = () => {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error('useSocket deve ser usado dentro de um SocketProvider');
    }
    return context;
};
