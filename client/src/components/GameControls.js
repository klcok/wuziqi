import React from 'react';
import soundManager from '../utils/SoundManager';

function GameControls({ resetGame, undo, setDifficulty, difficulty, canUndo, disabled }) {
  // 处理按钮点击，播放音效
  const handleButtonClick = (callback) => {
    soundManager.playButtonClick();
    if (callback) callback();
  };
  
  return (
    <div className="info-card">
      <h3>游戏控制</h3>
      
      <div className="difficulty-selector">
        <button
          className={`difficulty-btn ${difficulty === 'easy' ? 'active' : ''}`}
          onClick={() => handleButtonClick(() => setDifficulty('easy'))}
          disabled={disabled}
        >
          简单
        </button>
        <button
          className={`difficulty-btn ${difficulty === 'medium' ? 'active' : ''}`}
          onClick={() => handleButtonClick(() => setDifficulty('medium'))}
          disabled={disabled}
        >
          中等
        </button>
        <button
          className={`difficulty-btn ${difficulty === 'hard' ? 'active' : ''}`}
          onClick={() => handleButtonClick(() => setDifficulty('hard'))}
          disabled={disabled}
        >
          困难
        </button>
      </div>
      
      <div className="btn-group">
        <button
          className="btn btn-secondary"
          onClick={() => handleButtonClick(undo)}
          disabled={disabled || !canUndo}
        >
          悔棋
        </button>
      </div>
      
      <div className="btn-group">
        <button
          className="btn btn-primary"
          onClick={() => handleButtonClick(resetGame)}
          disabled={disabled}
        >
          重新开始
        </button>
      </div>
      
      <div className="game-rules">
        <h4>游戏规则</h4>
        <ul>
          <li>黑子先手，白子后手</li>
          <li>先连成五子的一方获胜</li>
          <li>可以选择不同难度与AI对战</li>
          <li>使用悔棋功能可撤销最近两步</li>
        </ul>
      </div>
    </div>
  );
}

export default GameControls;