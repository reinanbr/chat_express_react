import { useState, useEffect, useRef } from 'react';
import { useSocket } from '../hooks/useSocket';
import './ChatRoom.css';

const ChatRoom = ({ nickname, roomName, initialMessages, onLeaveRoom }) => {
    const [messages, setMessages] = useState(initialMessages || []);
    const [newMessage, setNewMessage] = useState('');
    const [userCount, setUserCount] = useState(0);
    const [typingUsers, setTypingUsers] = useState([]);
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const { socket } = useSocket();

    // Auto-scroll para a última mensagem
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Configurar listeners do socket
    useEffect(() => {
        if (!socket) return;

        // Listener para novas mensagens
        const handleReceiveMessage = (message) => {
            setMessages(prev => [...prev, message]);
        };

        // Listener para atualização do contador de usuários
        const handleUserCountUpdate = (count) => {
            setUserCount(count);
        };

        // Listener para indicador de digitação
        const handleUserTyping = ({ nickname: typingNickname, isTyping: typing }) => {
            setTypingUsers(prev => {
                if (typing) {
                    // Adicionar usuário à lista de digitação (se não estiver já)
                    if (!prev.includes(typingNickname)) {
                        return [...prev, typingNickname];
                    }
                    return prev;
                } else {
                    // Remover usuário da lista de digitação
                    return prev.filter(user => user !== typingNickname);
                }
            });
        };

        // Registrar listeners
        socket.on('receiveMessage', handleReceiveMessage);
        socket.on('userCountUpdate', handleUserCountUpdate);
        socket.on('userTyping', handleUserTyping);

        // Cleanup
        return () => {
            socket.off('receiveMessage', handleReceiveMessage);
            socket.off('userCountUpdate', handleUserCountUpdate);
            socket.off('userTyping', handleUserTyping);
        };
    }, [socket]);

    // Enviar mensagem
    const handleSendMessage = (e) => {
        e.preventDefault();
        
        const trimmedMessage = newMessage.trim();
        if (!trimmedMessage || !socket) return;

        // Enviar mensagem para o servidor
        socket.emit('sendMessage', trimmedMessage);
        
        // Limpar campo de input
        setNewMessage('');
        
        // Parar indicador de digitação
        if (isTyping) {
            setIsTyping(false);
            socket.emit('typing', false);
        }
    };

    // Gerenciar indicador de digitação
    const handleTyping = (e) => {
        setNewMessage(e.target.value);

        if (!socket) return;

        // Se começou a digitar
        if (e.target.value.length > 0 && !isTyping) {
            setIsTyping(true);
            socket.emit('typing', true);
        }

        // Reset do timeout para parar indicador de digitação
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            if (isTyping) {
                setIsTyping(false);
                socket.emit('typing', false);
            }
        }, 1000); // Parar de mostrar "digitando" após 1 segundo sem digitar
    };

    // Formatação de timestamp
    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Renderizar mensagem
    const renderMessage = (message) => {
        const isSystemMessage = message.type === 'system';
        const isOwnMessage = message.nickname === nickname;

        return (
            <div 
                key={message.id} 
                className={`message ${isSystemMessage ? 'system-message' : ''} ${isOwnMessage ? 'own-message' : ''}`}
            >
                {isSystemMessage ? (
                    <div className="system-content">
                        <span className="system-icon">ℹ️</span>
                        <span className="system-text">{message.content}</span>
                        <span className="message-time">{formatTime(message.timestamp)}</span>
                    </div>
                ) : (
                    <div className="user-message">
                        <div className="message-header">
                            <span className="message-nickname">{message.nickname}</span>
                            <span className="message-time">{formatTime(message.timestamp)}</span>
                        </div>
                        <div className="message-content">{message.content}</div>
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="chat-room">
            {/* Header do Chat */}
            <div className="chat-header">
                <div className="room-info">
                    <h2>💬 {roomName}</h2>
                    <span className="user-count">👥 {userCount} online</span>
                </div>
                <button onClick={onLeaveRoom} className="leave-button">
                    🚪 Sair
                </button>
            </div>

            {/* Área de Mensagens */}
            <div className="messages-container">
                <div className="messages-list">
                    {messages.map(renderMessage)}
                    
                    {/* Indicador de digitação */}
                    {typingUsers.length > 0 && (
                        <div className="typing-indicator">
                            <span className="typing-text">
                                {typingUsers.length === 1 
                                    ? `${typingUsers[0]} está digitando...`
                                    : `${typingUsers.length} pessoas estão digitando...`
                                }
                            </span>
                            <div className="typing-dots">
                                <span></span>
                                <span></span>
                                <span></span>
                            </div>
                        </div>
                    )}
                    
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Área de Input */}
            <div className="message-input-container">
                <form onSubmit={handleSendMessage} className="message-form">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={handleTyping}
                        placeholder="Digite sua mensagem..."
                        className="message-input"
                        maxLength="500"
                        autoFocus
                    />
                    <button 
                        type="submit" 
                        disabled={!newMessage.trim()}
                        className="send-button"
                    >
                        📤
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ChatRoom;
