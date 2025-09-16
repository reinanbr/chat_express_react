import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../hooks/useSocket';
import './RoomSelection.css';

const RoomSelection = ({ nickname, onRoomJoined }) => {
    const [rooms, setRooms] = useState([]);
    const [newRoomName, setNewRoomName] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const { socket } = useSocket();

    // Carregar salas disponíveis
    const loadRooms = useCallback(async () => {
        if (!socket) return;

        setRefreshing(true);
        try {
            socket.emit('getRooms', (roomList) => {
                setRooms(roomList);
                setRefreshing(false);
            });
        } catch (error) {
            console.error('Erro ao carregar salas:', error);
            setError('Erro ao carregar salas');
            setRefreshing(false);
        }
    }, [socket]);

    useEffect(() => {
        if (socket && socket.connected) {
            loadRooms();
        }
    }, [socket, loadRooms]);

    // Criar nova sala
    const handleCreateRoom = async (e) => {
        e.preventDefault();
        if (!socket) return;

        const finalRoomName = newRoomName.trim() || `Sala de ${nickname}`;
        setLoading(true);
        setError('');

        try {
            socket.emit('createRoom', finalRoomName, (response) => {
                if (response.success) {
                    onRoomJoined(response.roomId, response.roomName, []);
                } else {
                    setError(response.error || 'Erro ao criar sala');
                }
                setLoading(false);
            });
        } catch (error) {
            console.error('Erro ao criar sala:', error);
            setError('Erro ao criar sala');
            setLoading(false);
        }
    };

    // Entrar em sala existente
    const handleJoinRoom = async (roomId) => {
        if (!socket) return;

        setLoading(true);
        setError('');

        try {
            socket.emit('joinRoom', roomId, (response) => {
                if (response.success) {
                    onRoomJoined(response.roomId, response.roomName, response.messages || []);
                } else {
                    setError(response.error || 'Erro ao entrar na sala');
                }
                setLoading(false);
            });
        } catch (error) {
            console.error('Erro ao entrar na sala:', error);
            setError('Erro ao entrar na sala');
            setLoading(false);
        }
    };

    return (
        <div className="room-selection">
            <div className="room-selection-container">
                <div className="room-header">
                    <h1>👋 Olá, {nickname}!</h1>
                    <p>Escolha uma sala para começar a conversar</p>
                </div>

                {error && (
                    <div className="error-banner">
                        {error}
                    </div>
                )}

                {/* Seção: Criar Nova Sala */}
                <div className="create-room-section">
                    <h2>🚀 Criar Nova Sala</h2>
                    <form onSubmit={handleCreateRoom} className="create-room-form">
                        <div className="form-group">
                            <input
                                type="text"
                                value={newRoomName}
                                onChange={(e) => setNewRoomName(e.target.value)}
                                placeholder={`Sala de ${nickname}`}
                                disabled={loading}
                                maxLength="50"
                            />
                        </div>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="create-button"
                        >
                            {loading ? 'Criando...' : 'Criar Sala'}
                        </button>
                    </form>
                </div>

                {/* Seção: Salas Disponíveis */}
                <div className="available-rooms-section">
                    <div className="section-header">
                        <h2>🏠 Salas Disponíveis</h2>
                        <button 
                            onClick={loadRooms} 
                            disabled={refreshing}
                            className="refresh-button"
                        >
                            {refreshing ? '🔄' : '↻'} Atualizar
                        </button>
                    </div>

                    {rooms.length === 0 ? (
                        <div className="no-rooms">
                            <p>😴 Nenhuma sala disponível no momento</p>
                            <p>Que tal criar a primeira sala?</p>
                        </div>
                    ) : (
                        <div className="rooms-list">
                            {rooms.map((room) => (
                                <div key={room.id} className="room-card">
                                    <div className="room-info">
                                        <h3>{room.name}</h3>
                                        <p>
                                            👥 {room.userCount} {room.userCount === 1 ? 'usuário' : 'usuários'}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => handleJoinRoom(room.id)}
                                        disabled={loading}
                                        className="join-button"
                                    >
                                        Entrar
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="room-selection-footer">
                    <p>💡 Dica: Você pode criar uma sala com nome personalizado ou usar o nome padrão</p>
                </div>
            </div>
        </div>
    );
};

export default RoomSelection;
