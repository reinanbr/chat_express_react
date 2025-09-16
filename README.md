# 💬 Chat Multiplayer - Express + React + Socket.IO

Um aplicativo de chat em tempo real completo e funcional, construído com Express.js (backend), React + Vite (frontend) e Socket.IO para comunicação em tempo real.

## 🚀 Funcionalidades

### ✨ Principais Características
- **💫 Tempo Real**: Mensagens instantâneas usando Socket.IO
- **👥 Múltiplas Salas**: Criação e participação em salas de chat
- **🔤 Indicador de Digitação**: Mostra quando outros usuários estão digitando
- **📊 Usuários Online**: Contador de usuários ativos em cada sala
- **📱 Responsivo**: Interface adaptável para desktop e mobile
- **🎨 Interface Moderna**: Design elegante e intuitivo

### 🎯 Fluxo de Usuário
1. **Landing Page**: Inserir nickname (com validação)
2. **Seleção de Sala**: Criar nova sala ou entrar em sala existente
3. **Chat em Tempo Real**: Conversar com outros usuários

### 🛠️ Funcionalidades Técnicas
- **Validação de Nickname**: Mínimo 2, máximo 20 caracteres
- **Mensagens do Sistema**: Notificações de entrada/saída de usuários
- **Auto-scroll**: Rolagem automática para novas mensagens
- **Persistência de Mensagens**: Histórico mantido durante a sessão
- **Gerenciamento de Estado**: Controle completo do ciclo de vida das salas

## 📁 Estrutura do Projeto

```
chat_express_react/
├── backend/                 # Servidor Express + Socket.IO
│   ├── package.json
│   └── server.js           # Servidor principal
├── frontend/               # Aplicação React + Vite
│   ├── package.json
│   ├── src/
│   │   ├── components/     # Componentes React
│   │   │   ├── LandingPage.jsx
│   │   │   ├── LandingPage.css
│   │   │   ├── RoomSelection.jsx
│   │   │   ├── RoomSelection.css
│   │   │   ├── ChatRoom.jsx
│   │   │   └── ChatRoom.css
│   │   ├── contexts/       # Contextos React
│   │   │   ├── socket-context.js
│   │   │   └── SocketContext.jsx
│   │   ├── hooks/          # Hooks personalizados
│   │   │   └── useSocket.js
│   │   ├── App.jsx         # Componente principal
│   │   ├── App.css         # Estilos globais
│   │   └── main.jsx        # Ponto de entrada
│   └── index.html
└── README.md              # Este arquivo
```

## ⚡ Instalação e Execução

### 📋 Pré-requisitos
- Node.js (versão 16 ou superior)
- npm ou yarn

### 🔧 Configuração

#### 1. Clone o repositório ou baixe os arquivos
```bash
# Se você clonou um repositório
git clone <url-do-repositorio>
cd chat_express_react

# Ou se você tem os arquivos localmente, navegue até a pasta
cd caminho/para/chat_express_react
```

#### 2. Configurar o Backend
```bash
# Navegue para a pasta do backend
cd backend

# Instale as dependências
npm install

# Inicie o servidor
npm run dev
```

O servidor rodará em `http://localhost:3001`

#### 3. Configurar o Frontend (em outro terminal)
```bash
# Navegue para a pasta do frontend
cd frontend

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev
```

O frontend rodará em `http://localhost:5173`

### 🌐 Acessando a Aplicação

1. Abra seu navegador
2. Acesse `http://localhost:5173`
3. Insira seu nickname
4. Crie uma sala ou entre em uma existente
5. Comece a conversar!

## 🔌 Eventos Socket.IO

### 📤 Eventos do Cliente para Servidor
- `setNickname(nickname)` - Define o nickname do usuário
- `createRoom(roomName, callback)` - Cria uma nova sala
- `joinRoom(roomId, callback)` - Entra em uma sala existente
- `sendMessage(messageContent)` - Envia uma mensagem
- `typing(isTyping)` - Indica se o usuário está digitando
- `getRooms(callback)` - Solicita lista de salas disponíveis

### 📥 Eventos do Servidor para Cliente
- `receiveMessage(message)` - Recebe uma nova mensagem
- `userCountUpdate(count)` - Atualização do número de usuários online
- `userTyping({nickname, isTyping})` - Indica que um usuário está digitando
- `error(errorMessage)` - Mensagem de erro

## 📱 Componentes React

### 🏠 LandingPage
- Entrada e validação de nickname
- Conexão inicial com o servidor Socket.IO
- Interface de boas-vindas

### 🏢 RoomSelection
- Criação de novas salas
- Lista de salas disponíveis com contador de usuários
- Atualização automática da lista

### 💬 ChatRoom
- Interface de chat em tempo real
- Histórico de mensagens
- Indicador de digitação
- Contador de usuários online
- Auto-scroll para novas mensagens

## 🎨 Características de Design

### 🌈 Paleta de Cores
- **Primária**: Gradiente azul-roxo (`#667eea` → `#764ba2`)
- **Secundária**: Verde para ações de criação (`#27ae60` → `#2ecc71`)
- **Neutras**: Cinzas para textos e bordas
- **Sistema**: Backgrounds claros para mensagens do sistema

### 📐 Layout
- **Design Responsivo**: Adaptável para diferentes tamanhos de tela
- **Cards e Gradientes**: Interface moderna com sombras e efeitos visuais
- **Tipografia**: Segoe UI para legibilidade
- **Animações**: Transições suaves e efeitos hover

## 🔧 Tecnologias Utilizadas

### 🖥️ Backend
- **Express.js**: Framework web para Node.js
- **Socket.IO**: Comunicação em tempo real
- **CORS**: Configuração de CORS para desenvolvimento
- **Nodemon**: Auto-reload durante desenvolvimento

### 🌐 Frontend
- **React**: Biblioteca para interfaces de usuário
- **Vite**: Empacotador e servidor de desenvolvimento
- **Socket.IO Client**: Cliente para comunicação WebSocket
- **CSS3**: Estilos modernos com gradientes e animações

## 🐛 Solução de Problemas

### ❗ Problemas Comuns

#### Backend não inicia
```bash
# Verifique se está na pasta correta
cd backend
# Reinstale as dependências
rm -rf node_modules package-lock.json
npm install
```

#### Frontend não conecta com backend
- Verifique se o backend está rodando na porta 3001
- Confirme que não há firewall bloqueando a conexão
- Certifique-se de que as URLs nos arquivos estão corretas

#### Erro de CORS
- O backend já está configurado para aceitar requisições do frontend
- Se mudou as portas, atualize a configuração de CORS no `server.js`

### 🔍 Logs e Debug
- **Backend**: Logs aparecem no terminal onde o servidor está rodando
- **Frontend**: Use as ferramentas de desenvolvimento do navegador (F12)
- **Socket.IO**: Logs de conexão aparecem no console do navegador

## 📈 Possíveis Melhorias

### 🚀 Funcionalidades Futuras
- **Autenticação**: Sistema de login/registro
- **Persistência**: Banco de dados para mensagens e usuários
- **Arquivos**: Upload e compartilhamento de imagens
- **Emojis**: Seletor de emojis e reações
- **Moderação**: Sistema de administração de salas
- **Notificações**: Notificações do navegador para novas mensagens
- **Temas**: Modo escuro/claro
- **Busca**: Busca em mensagens e salas

### 🔧 Melhorias Técnicas
- **Testes**: Testes unitários e de integração
- **Docker**: Containerização da aplicação
- **Deploy**: Configuração para produção
- **Performance**: Otimizações de carregamento
- **Segurança**: Validações mais rigorosas e sanitização

## 📄 Licença

Este projeto é open source e está disponível sob a licença MIT.

## 👨‍💻 Desenvolvimento

Desenvolvido como demonstração de um chat multiplayer completo usando tecnologias modernas de desenvolvimento web.

---

**🎉 Divirta-se conversando!** 

Para dúvidas ou sugestões, sinta-se à vontade para abrir uma issue ou contribuir com o projeto.
