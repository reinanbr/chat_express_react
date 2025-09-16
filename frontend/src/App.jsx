import { useState } from 'react';
import { SocketProvider } from './contexts/SocketContext';
import LandingPage from './components/LandingPage';
import RoomSelection from './components/RoomSelection';
import ChatRoom from './components/ChatRoom';
import './App.css';

// Estados da aplicação
const APP_STATES = {
  LANDING: 'landing',
  ROOM_SELECTION: 'room_selection',
  CHAT: 'chat'
};

function App() {
  const [appState, setAppState] = useState(APP_STATES.LANDING);
  const [nickname, setNickname] = useState('');
  const [currentRoom, setCurrentRoom] = useState(null);

  // Callback para quando o nickname é definido
  const handleNicknameSet = (nick) => {
    setNickname(nick);
    setAppState(APP_STATES.ROOM_SELECTION);
  };

  // Callback para quando uma sala é selecionada
  const handleRoomJoined = (roomId, roomName, messages) => {
    setCurrentRoom({
      id: roomId,
      name: roomName,
      messages: messages
    });
    setAppState(APP_STATES.CHAT);
  };

  // Callback para sair da sala
  const handleLeaveRoom = () => {
    setCurrentRoom(null);
    setAppState(APP_STATES.ROOM_SELECTION);
  };

  // Renderizar componente baseado no estado atual
  const renderCurrentView = () => {
    switch (appState) {
      case APP_STATES.LANDING:
        return (
          <LandingPage onNicknameSet={handleNicknameSet} />
        );
      
      case APP_STATES.ROOM_SELECTION:
        return (
          <RoomSelection 
            nickname={nickname}
            onRoomJoined={handleRoomJoined}
          />
        );
      
      case APP_STATES.CHAT:
        return (
          <ChatRoom
            nickname={nickname}
            roomName={currentRoom.name}
            initialMessages={currentRoom.messages}
            onLeaveRoom={handleLeaveRoom}
          />
        );
      
      default:
        return <LandingPage onNicknameSet={handleNicknameSet} />;
    }
  };

  return (
    <SocketProvider>
      <div className="app">
        {renderCurrentView()}
      </div>
    </SocketProvider>
  );
}

export default App;
