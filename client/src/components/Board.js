import React, { useRef, useEffect, useCallback } from 'react';
import soundManager from '../utils/SoundManager';

const BOARD_SIZE = 15;
const CELL_SIZE = 30;
const STONE_RADIUS = 12;
const MARGIN = 30;

function Board({ board, onCellClick, lastMove, currentPlayer, gameOver }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const [hoveredCell, setHoveredCell] = React.useState(null);
  const [animatingStones, setAnimatingStones] = React.useState([]);
  
  // 添加动画石头
  const addAnimatingStone = useCallback((row, col, player) => {
    const newStone = { row, col, player, progress: 0, opacity: 0 };
    setAnimatingStones(prev => [...prev, newStone]);
    
    // 动画函数
    const animate = () => {
      setAnimatingStones(prev => 
        prev.map(stone => {
          if (stone.row === row && stone.col === col) {
            const newProgress = Math.min(stone.progress + 0.15, 1);
            return {
              ...stone,
              progress: newProgress,
              opacity: newProgress,
              scale: 0.5 + newProgress * 0.5
            };
          }
          return stone;
        })
      );
      
      // 检查动画是否完成
      const isComplete = animatingStones.find(stone => 
        stone.row === row && stone.col === col && stone.progress < 1
      ) === undefined;
      
      if (!isComplete) {
        setTimeout(() => {
          setAnimatingStones(prev => 
            prev.filter(stone => !(stone.row === row && stone.col === col))
          );
        }, 100);
      }
    };
    
    // 启动动画
    const animationInterval = setInterval(() => {
      animate();
      if (animatingStones.find(stone => 
        stone.row === row && stone.col === col && stone.progress >= 1
      )) {
        clearInterval(animationInterval);
      }
    }, 16);
    
    // 播放落子音效
    soundManager.playPlaceStone();
  }, [animatingStones]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 清空画布
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 绘制棋盘背景
    ctx.fillStyle = '#D4A574';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // 绘制网格线
    ctx.strokeStyle = '#5D4037';
    ctx.lineWidth = 1;
    
    for (let i = 0; i < BOARD_SIZE; i++) {
      // 垂直线
      ctx.beginPath();
      ctx.moveTo(MARGIN + i * CELL_SIZE, MARGIN);
      ctx.lineTo(MARGIN + i * CELL_SIZE, MARGIN + (BOARD_SIZE - 1) * CELL_SIZE);
      ctx.stroke();
      
      // 水平线
      ctx.beginPath();
      ctx.moveTo(MARGIN, MARGIN + i * CELL_SIZE);
      ctx.lineTo(MARGIN + (BOARD_SIZE - 1) * CELL_SIZE, MARGIN + i * CELL_SIZE);
      ctx.stroke();
    }
    
    // 绘制星位点
    const starPoints = [
      [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
    ];
    
    ctx.fillStyle = '#5D4037';
    for (const [x, y] of starPoints) {
      ctx.beginPath();
      ctx.arc(
        MARGIN + x * CELL_SIZE,
        MARGIN + y * CELL_SIZE,
        3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    
    // 绘制棋子
    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (board[row][col] !== 0) {
          drawStone(ctx, row, col, board[row][col]);
        }
      }
    }
    
    // 绘制动画中的棋子
    for (const stone of animatingStones) {
      drawAnimatingStone(ctx, stone);
    }
    
    // 标记最后一步
    if (lastMove) {
      const { row, col } = lastMove;
      const x = MARGIN + col * CELL_SIZE;
      const y = MARGIN + row * CELL_SIZE;
      
      ctx.strokeStyle = '#ff5722';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, STONE_RADIUS + 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    
    // 绘制悬停提示
    if (hoveredCell && !gameOver && currentPlayer === 1 && board[hoveredCell.row][hoveredCell.col] === 0) {
      drawStone(ctx, hoveredCell.row, hoveredCell.col, 1, 0.5);
    }
  }, [board, lastMove, hoveredCell, currentPlayer, gameOver, animatingStones]);
  
  // 绘制棋子
  const drawStone = (ctx, row, col, player, opacity = 1) => {
    const x = MARGIN + col * CELL_SIZE;
    const y = MARGIN + row * CELL_SIZE;
    
    ctx.globalAlpha = opacity;
    
    // 绘制棋子阴影
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    // 绘制棋子
    ctx.beginPath();
    ctx.arc(x, y, STONE_RADIUS, 0, Math.PI * 2);
    
    if (player === 1) {
      // 黑子
      const gradient = ctx.createRadialGradient(x - 4, y - 4, 0, x, y, STONE_RADIUS);
      gradient.addColorStop(0, '#444');
      gradient.addColorStop(1, '#000');
      ctx.fillStyle = gradient;
    } else {
      // 白子
      const gradient = ctx.createRadialGradient(x - 4, y - 4, 0, x, y, STONE_RADIUS);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(1, '#ddd');
      ctx.fillStyle = gradient;
    }
    
    ctx.fill();
    
    // 重置阴影
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    ctx.globalAlpha = 1;
  };
  
  // 绘制动画中的棋子
  const drawAnimatingStone = (ctx, stone) => {
    const x = MARGIN + stone.col * CELL_SIZE;
    const y = MARGIN + stone.row * CELL_SIZE;
    const radius = STONE_RADIUS * (stone.scale || 1);
    
    ctx.globalAlpha = stone.opacity || 1;
    
    // 绘制棋子阴影
    ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 2;
    ctx.shadowOffsetY = 2;
    
    // 绘制棋子
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    
    if (stone.player === 1) {
      // 黑子
      const gradient = ctx.createRadialGradient(x - 4, y - 4, 0, x, y, radius);
      gradient.addColorStop(0, '#444');
      gradient.addColorStop(1, '#000');
      ctx.fillStyle = gradient;
    } else {
      // 白子
      const gradient = ctx.createRadialGradient(x - 4, y - 4, 0, x, y, radius);
      gradient.addColorStop(0, '#fff');
      gradient.addColorStop(1, '#ddd');
      ctx.fillStyle = gradient;
    }
    
    ctx.fill();
    
    // 重置阴影
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    
    ctx.globalAlpha = 1;
  };
  
  // 处理点击事件
  const handleCanvasClick = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // 计算点击位置对应的棋盘坐标
    const col = Math.round((x - MARGIN) / CELL_SIZE);
    const row = Math.round((y - MARGIN) / CELL_SIZE);
    
    // 检查坐标是否在有效范围内
    if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
      onCellClick(row, col);
      // 如果是玩家落子且位置为空，添加动画
      if (board[row][col] === 0 && currentPlayer === 1) {
        addAnimatingStone(row, col, 1);
      }
    }
  };
  
  // 处理鼠标移动事件
  const handleMouseMove = (event) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    // 计算鼠标位置对应的棋盘坐标
    const col = Math.round((x - MARGIN) / CELL_SIZE);
    const row = Math.round((y - MARGIN) / CELL_SIZE);
    
    // 检查坐标是否在有效范围内
    if (row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE) {
      setHoveredCell({ row, col });
    } else {
      setHoveredCell(null);
    }
  };
  
  // 处理鼠标离开事件
  const handleMouseLeave = () => {
    setHoveredCell(null);
  };
  
  return (
    <div className="board-container">
      <canvas
        ref={canvasRef}
        width={MARGIN * 2 + (BOARD_SIZE - 1) * CELL_SIZE}
        height={MARGIN * 2 + (BOARD_SIZE - 1) * CELL_SIZE}
        onClick={handleCanvasClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ cursor: hoveredCell ? 'pointer' : 'default' }}
      />
    </div>
  );
}

export default Board;