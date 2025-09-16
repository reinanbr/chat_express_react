const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);

// Configuração do CORS para o Express
app.use(cors({
    origin: "http://localhost:5173", // URL padrão do Vite
    methods: ["GET", "POST"]
}));

// Configuração do Socket.IO com CORS
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:5173",
        methods: ["GET", "POST"]
    }
});

// Estruturas para armazenar dados em memória
const rooms = new Map(); // Map de roomId -> { name, users: Set, messages: [] }
const users = new Map(); // Map de socketId -> { nickname, roomId }

// Middleware para parsing JSON
app.use(express.json());

// Rota básica para teste
app.get('/', (req, res) => {
    res.json({ message: 'Servidor do Chat funcionando!' });
});

// Rota para listar salas disponíveis
app.get('/api/rooms', (req, res) => {
    const roomList = Array.from(rooms.entries()).map(([id, room]) => ({
        id,
        name: room.name,
        userCount: room.users.size
    }));
    res.json(roomList);
});

// Eventos do Socket.IO
io.on('connection', (socket) => {
    console.log('Usuário conectado:', socket.id);

    // Evento: Usuário define seu nickname
    socket.on('setNickname', (nickname) => {
        users.set(socket.id, { nickname, roomId: null });
        console.log(`Usuário ${socket.id} definiu nickname como: ${nickname}`);
    });

    // Evento: Criar nova sala
    socket.on('createRoom', (roomName, callback) => {
        const user = users.get(socket.id);
        if (!user) {
            callback({ success: false, error: 'Nickname não definido' });
            return;
        }

        const roomId = generateRoomId();
        const finalRoomName = roomName || `Sala de ${user.nickname}`;
        
        // Criar a sala
        rooms.set(roomId, {
            name: finalRoomName,
            users: new Set([socket.id]),
            messages: []
        });

        // Atualizar o usuário
        user.roomId = roomId;
        socket.join(roomId);

        // Mensagem de sistema
        const systemMessage = {
            id: Date.now(),
            type: 'system',
            content: `${user.nickname} criou a sala`,
            timestamp: new Date().toISOString()
        };

        rooms.get(roomId).messages.push(systemMessage);

        // Confirmar criação para o criador
        callback({ 
            success: true, 
            roomId, 
            roomName: finalRoomName 
        });

        // Enviar mensagem de sistema e atualizar contadores
        socket.emit('receiveMessage', systemMessage);
        io.to(roomId).emit('userCountUpdate', rooms.get(roomId).users.size);
        
        console.log(`Sala ${roomId} (${finalRoomName}) criada por ${user.nickname}`);
    });

    // Evento: Entrar em uma sala existente
    socket.on('joinRoom', (roomId, callback) => {
        const user = users.get(socket.id);
        if (!user) {
            callback({ success: false, error: 'Nickname não definido' });
            return;
        }

        const room = rooms.get(roomId);
        if (!room) {
            callback({ success: false, error: 'Sala não encontrada' });
            return;
        }

        // Remover da sala anterior se estiver em alguma
        if (user.roomId && rooms.has(user.roomId)) {
            leaveCurrentRoom(socket.id);
        }

        // Entrar na nova sala
        room.users.add(socket.id);
        user.roomId = roomId;
        socket.join(roomId);

        // Mensagem de sistema
        const systemMessage = {
            id: Date.now(),
            type: 'system',
            content: `${user.nickname} entrou na sala`,
            timestamp: new Date().toISOString()
        };

        room.messages.push(systemMessage);

        // Confirmar entrada
        callback({ 
            success: true, 
            roomId, 
            roomName: room.name,
            messages: room.messages // Enviar histórico de mensagens
        });

        // Notificar outros usuários da sala
        socket.to(roomId).emit('receiveMessage', systemMessage);
        io.to(roomId).emit('userCountUpdate', room.users.size);

        console.log(`${user.nickname} entrou na sala ${roomId}`);
    });

    // Evento: Enviar mensagem
    socket.on('sendMessage', (messageContent) => {
        const user = users.get(socket.id);
        if (!user || !user.roomId) {
            socket.emit('error', 'Você precisa estar em uma sala para enviar mensagens');
            return;
        }

        const room = rooms.get(user.roomId);
        if (!room) {
            socket.emit('error', 'Sala não encontrada');
            return;
        }

        const message = {
            id: Date.now(),
            type: 'user',
            nickname: user.nickname,
            content: messageContent,
            timestamp: new Date().toISOString()
        };

        // Adicionar mensagem ao histórico da sala
        room.messages.push(message);

        // Enviar mensagem para todos na sala
        io.to(user.roomId).emit('receiveMessage', message);

        console.log(`Mensagem de ${user.nickname} na sala ${user.roomId}: ${messageContent}`);
    });

    // Evento: Usuário está digitando
    socket.on('typing', (isTyping) => {
        const user = users.get(socket.id);
        if (!user || !user.roomId) return;

        // Notificar outros usuários da sala (exceto o próprio usuário)
        socket.to(user.roomId).emit('userTyping', {
            nickname: user.nickname,
            isTyping
        });
    });

    // Evento: Listar salas disponíveis
    socket.on('getRooms', (callback) => {
        const roomList = Array.from(rooms.entries()).map(([id, room]) => ({
            id,
            name: room.name,
            userCount: room.users.size
        }));
        callback(roomList);
    });

    // Evento: Desconexão
    socket.on('disconnect', () => {
        const user = users.get(socket.id);
        if (user) {
            console.log(`Usuário ${user.nickname} (${socket.id}) desconectado`);
            
            // Remover da sala atual
            if (user.roomId) {
                leaveCurrentRoom(socket.id);
            }
            
            // Remover usuário da lista
            users.delete(socket.id);
        } else {
            console.log('Usuário desconectado:', socket.id);
        }
    });
});

// Função auxiliar para remover usuário da sala atual
function leaveCurrentRoom(socketId) {
    const user = users.get(socketId);
    if (!user || !user.roomId) return;

    const room = rooms.get(user.roomId);
    if (room) {
        room.users.delete(socketId);

        // Mensagem de sistema
        const systemMessage = {
            id: Date.now(),
            type: 'system',
            content: `${user.nickname} saiu da sala`,
            timestamp: new Date().toISOString()
        };

        room.messages.push(systemMessage);

        // Notificar usuários restantes
        io.to(user.roomId).emit('receiveMessage', systemMessage);
        io.to(user.roomId).emit('userCountUpdate', room.users.size);

        // Remover sala se estiver vazia
        if (room.users.size === 0) {
            rooms.delete(user.roomId);
            console.log(`Sala ${user.roomId} removida (vazia)`);
        }
    }

    user.roomId = null;
}

// Função para gerar ID único da sala
function generateRoomId() {
    return 'room_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
}

const PORT = process.env.PORT || 3002;

server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Acesse: http://localhost:${PORT}`);
});
