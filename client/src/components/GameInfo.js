import React, { useEffect } from 'react';
import soundManager from '../utils/SoundManager';

function GameInfo({ gameState, aiThinking }) {
  const { currentPlayer, gameOver, winner, moveHistory, aiDifficulty } = gameState;
  
  // 播放游戏结束音效
  useEffect(() => {
    if (gameOver) {
      if (winner === 1) {
        soundManager.playWin();
      } else if (winner === 2) {
        soundManager.playLose();
      }
    }
  }, [gameOver, winner]);
  
  const getStatusText = () => {
    if (gameOver) {
      if (winner === 1) {
        return <div className="game-over-text win-text">恭喜你赢了！</div>;
      } else if (winner === 2) {
        return <div className="game-over-text lose-text">AI获胜，再接再厉！</div>;
      } else {
        return <div className="game-over-text draw-text">平局！</div>;
      }
    } else {
      if (currentPlayer === 1) {
        return <div className="status-text player-turn">你的回合（黑子）</div>;
      } else {
        return (
          <div className="status-text ai-turn">
            AI思考中（白子）{aiThinking && <div className="loading-spinner"></div>}
          </div>
        );
      }
    }
  };
  
  const getDifficultyText = () => {
    switch (aiDifficulty) {
      case 'easy':
        return '简单';
      case 'medium':
        return '中等';
      case 'hard':
        return '困难';
      default:
        return '未知';
    }
  };
  
  const getRecentMoves = () => {
    // 只显示最近5步
    return moveHistory.slice(-5).reverse();
  };
  
  return (
    <div className="info-card">
      <h3>游戏状态</h3>
      {getStatusText()}
      
      <div className="game-stats">
        <div className="stat-item">
          <span className="stat-label">AI难度：</span>
          <span className="stat-value">{getDifficultyText()}</span>
        </div>
        <div className="stat-item">
          <span className="stat-label">总步数：</span>
          <span className="stat-value">{moveHistory.length}</span>
        </div>
      </div>
      
      <div className="recent-moves">
        <h4>最近棋步</h4>
        <div className="moves-list">
          {getRecentMoves().length > 0 ? (
            getRecentMoves().map((move, index) => (
              <div key={index} className="history-item">
                <span className={`player-indicator ${move.player === 1 ? 'black-stone' : 'white-stone'}`}></span>
                <span>{move.player === 1 ? '黑子' : '白子'}: ({move.row + 1}, {move.col + 1})</span>
              </div>
            ))
          ) : (
            <div className="no-moves">暂无棋步</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GameInfo;