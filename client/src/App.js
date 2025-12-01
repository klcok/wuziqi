import React, { useEffect, useState, useRef } from 'react';
import io from 'socket.io-client';
import Board from './components/Board';
import GameInfo from './components/GameInfo';
import GameControls from './components/GameControls';
import './App.css';

// 导入服务器端口配置
let SERVER_PORT = 6789; // 默认值
try {
  const portConfig = require('./serverPort.js');
  SERVER_PORT = portConfig.SERVER_PORT;
} catch (err) {
  console.warn('无法加载服务器端口配置，使用默认值6789');
}

// 允许通过URL参数覆盖端口
const urlParams = new URLSearchParams(window.location.search);
const urlPort = urlParams.get('port');
if (urlPort) {
  SERVER_PORT = parseInt(urlPort, 10);
}

function App() {
  const [socket, setSocket] = useState(null);
  const [gameState, setGameState] = useState({
    board: Array(15).fill().map(() => Array(15).fill(0)),
    currentPlayer: 1,
    gameOver: false,
    winner: null,
    moveHistory: [],
    aiDifficulty: 'medium'
  });
  const [lastMove, setLastMove] = useState(null);
  const [aiThinking, setAiThinking] = useState(false);
  
  useEffect(() => {
    // 连接到服务器
    const newSocket = io(`http://localhost:${SERVER_PORT}`);
    setSocket(newSocket);
    
    // 监听游戏状态更新
    newSocket.on('gameState', (state) => {
      setGameState(state);
      setAiThinking(false);
    });
    
    // 监听AI移动
    newSocket.on('aiMove', (move) => {
      setLastMove(move);
      setAiThinking(false);
    });
    
    return () => newSocket.close();
  }, []);
  
  // 处理玩家落子
  const handleCellClick = (row, col) => {
    if (socket && gameState.currentPlayer === 1 && !gameState.gameOver && !aiThinking) {
      setAiThinking(true);
      socket.emit('playerMove', { row, col });
      setLastMove({ row, col });
    }
  };
  
  // 重置游戏
  const resetGame = () => {
    if (socket) {
      socket.emit('resetGame');
      setLastMove(null);
      setAiThinking(false);
    }
  };
  
  // 悔棋
  const undo = () => {
    if (socket && !aiThinking) {
      socket.emit('undo');
      // 获取倒数第二个移动（应该是玩家的上一步）
      const playerMoves = gameState.moveHistory.filter(move => move.player === 1);
      if (playerMoves.length > 1) {
        setLastMove(playerMoves[playerMoves.length - 2]);
      } else {
        setLastMove(null);
      }
    }
  };
  
  // 设置难度
  const setDifficulty = (difficulty) => {
    if (socket) {
      socket.emit('setDifficulty', difficulty);
    }
  };
  
  return (
    <div className="App">
      <header className="App-header">
        <h1>五子棋游戏</h1>
      </header>
      <main className="App-main">
        <div className="game-container">
          <div className="game-board">
            <Board 
              board={gameState.board} 
              onCellClick={handleCellClick}
              lastMove={lastMove}
              currentPlayer={gameState.currentPlayer}
              gameOver={gameState.gameOver}
            />
          </div>
          <div className="game-info-panel">
            <GameInfo 
              gameState={gameState}
              aiThinking={aiThinking}
            />
            <GameControls 
              resetGame={resetGame}
              undo={undo}
              setDifficulty={setDifficulty}
              difficulty={gameState.aiDifficulty}
              canUndo={gameState.moveHistory.length >= 2}
              disabled={aiThinking}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;