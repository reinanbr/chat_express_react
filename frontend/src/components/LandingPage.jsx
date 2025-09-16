import { useState } from 'react';
import { useSocket } from '../hooks/useSocket';
import './LandingPage.css';

const LandingPage = ({ onNicknameSet }) => {
    const [nickname, setNickname] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { socket, connectSocket } = useSocket();

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validação do nickname
        const trimmedNickname = nickname.trim();
        if (!trimmedNickname) {
            setError('Por favor, insira um nome de usuário');
            return;
        }

        if (trimmedNickname.length < 2) {
            setError('O nome deve ter pelo menos 2 caracteres');
            return;
        }

        if (trimmedNickname.length > 20) {
            setError('O nome deve ter no máximo 20 caracteres');
            return;
        }

        setError('');
        setLoading(true);

        try {
            // Conectar ao socket se não estiver conectado
            if (!socket.connected) {
                connectSocket();
                
                // Aguardar conexão
                await new Promise((resolve, reject) => {
                    const timeout = setTimeout(() => {
                        reject(new Error('Timeout na conexão'));
                    }, 5000);

                    socket.on('connect', () => {
                        clearTimeout(timeout);
                        resolve();
                    });

                    socket.on('connect_error', (error) => {
                        clearTimeout(timeout);
                        reject(error);
                    });
                });
            }

            // Definir nickname no servidor
            socket.emit('setNickname', trimmedNickname);
            
            // Chamar callback para avançar para próxima tela
            onNicknameSet(trimmedNickname);

        } catch (error) {
            console.error('Erro ao conectar:', error);
            setError('Erro ao conectar com o servidor. Tente novamente.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="landing-page">
            <div className="landing-container">
                <div className="landing-header">
                    <h1>💬 Chat Multiplayer</h1>
                    <p>Conecte-se e converse com pessoas do mundo inteiro!</p>
                </div>

                <form onSubmit={handleSubmit} className="nickname-form">
                    <div className="form-group">
                        <label htmlFor="nickname">Escolha seu nome de usuário:</label>
                        <input
                            type="text"
                            id="nickname"
                            value={nickname}
                            onChange={(e) => setNickname(e.target.value)}
                            placeholder="Digite seu nickname..."
                            disabled={loading}
                            maxLength="20"
                            autoFocus
                        />
                        {error && <span className="error-message">{error}</span>}
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading || !nickname.trim()}
                        className="enter-button"
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Conectando...
                            </>
                        ) : (
                            'Entrar no Chat'
                        )}
                    </button>
                </form>

                <div className="landing-features">
                    <div className="feature">
                        <span className="feature-icon">🚀</span>
                        <span>Tempo real</span>
                    </div>
                    <div className="feature">
                        <span className="feature-icon">👥</span>
                        <span>Múltiplas salas</span>
                    </div>
                    <div className="feature">
                        <span className="feature-icon">💬</span>
                        <span>Chat instantâneo</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LandingPage;
