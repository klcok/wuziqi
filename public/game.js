class WuziqiGame {
    constructor() {
        this.canvas = document.getElementById('gameBoard');
        this.ctx = this.canvas.getContext('2d');
        this.cellSize = 30;
        this.boardSize = 15;
        this.board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(0));
        this.currentPlayer = 1; // 1: 黑子(玩家), 2: 白子(AI)
        this.gameOver = false;
        this.moveHistory = [];
        this.lastMove = null;
        this.aiDifficulty = 'medium';
        this.soundEnabled = true;
        this.aiFirst = false;
        this.animatingStones = [];
        
        // 初始化
        this.init();
    }
    
    init() {
        this.setupCanvas();
        this.drawBoard();
        this.bindEvents();
        this.updateStatus();
        
        // 如果AI先手，让AI先走
        if (this.aiFirst) {
            this.aiMove();
        }
    }
    
    setupCanvas() {
        // 设置Canvas尺寸
        this.canvas.width = this.cellSize * this.boardSize;
        this.canvas.height = this.cellSize * this.boardSize;
    }
    
    bindEvents() {
        // 棋盘点击事件
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseleave', () => this.handleMouseLeave());
        
        // 控制按钮事件
        document.getElementById('newGameBtn').addEventListener('click', () => this.newGame());
        document.getElementById('undoBtn').addEventListener('click', () => this.undo());
        document.getElementById('settingsBtn').addEventListener('click', () => this.openSettings());
        
        // AI难度选择
        document.querySelectorAll('input[name="difficulty"]').forEach(input => {
            input.addEventListener('change', (e) => {
                this.aiDifficulty = e.target.value;
            });
        });
        
        // 设置模态框
        document.getElementById('saveSettings').addEventListener('click', () => this.saveSettings());
        document.getElementById('cancelSettings').addEventListener('click', () => this.closeSettings());
    }
    
    handleClick(e) {
        if (this.gameOver || this.currentPlayer === 2) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 计算点击的棋盘坐标
        const col = Math.floor(x / this.cellSize);
        const row = Math.floor(y / this.cellSize);
        
        // 检查是否在棋盘范围内且该位置为空
        if (row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize && this.board[row][col] === 0) {
            this.placeStone(row, col, this.currentPlayer);
            
            // 检查游戏是否结束
            if (this.checkWin(row, col, this.currentPlayer)) {
                this.endGame(this.currentPlayer);
            } else if (this.checkDraw()) {
                this.endGame(0); // 平局
            } else {
                // 切换玩家
                this.currentPlayer = 3 - this.currentPlayer; // 1 -> 2, 2 -> 1
                this.updateStatus();
                
                // AI回合
                if (this.currentPlayer === 2) {
                    setTimeout(() => this.aiMove(), 500);
                }
            }
        }
    }
    
    handleMouseMove(e) {
        if (this.gameOver || this.currentPlayer === 2) return;
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 计算鼠标所在的棋盘坐标
        const col = Math.floor(x / this.cellSize);
        const row = Math.floor(y / this.cellSize);
        
        // 重绘棋盘
        this.drawBoard();
        
        // 如果在棋盘范围内且该位置为空，显示预览
        if (row >= 0 && row < this.boardSize && col >= 0 && col < this.boardSize && this.board[row][col] === 0) {
            this.drawStonePreview(row, col, this.currentPlayer);
        }
    }
    
    handleMouseLeave() {
        this.drawBoard();
    }
    
    placeStone(row, col, player) {
        // 放置棋子
        this.board[row][col] = player;
        this.moveHistory.push({ row, col, player });
        this.lastMove = { row, col };
        
        // 播放音效
        if (this.soundEnabled) {
            this.playPlaceStoneSound();
        }
        
        // 添加动画
        this.addAnimatingStone(row, col, player);
        
        // 重绘棋盘
        this.drawBoard();
        
        // 更新UI
        document.getElementById('undoBtn').disabled = false;
    }
    
    addAnimatingStone(row, col, player) {
        this.animatingStones.push({
            row,
            col,
            player,
            progress: 0
        });
        
        const animate = () => {
            this.animatingStones = this.animatingStones.map(stone => {
                if (stone.row === row && stone.col === col) {
                    return {
                        ...stone,
                        progress: Math.min(stone.progress + 0.1, 1)
                    };
                }
                return stone;
            });
            
            this.drawBoard();
            
            if (this.animatingStones.some(s => s.row === row && s.col === col && s.progress < 1)) {
                requestAnimationFrame(animate);
            } else {
                // 动画完成，移除这个石头
                this.animatingStones = this.animatingStones.filter(
                    stone => !(stone.row === row && stone.col === col)
                );
                this.drawBoard();
            }
        };
        
        requestAnimationFrame(animate);
    }
    
    drawBoard() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制棋盘背景
        this.ctx.fillStyle = '#D2691E';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制网格线
        this.ctx.strokeStyle = '#5D4037';
        this.ctx.lineWidth = 1;
        
        for (let i = 0; i < this.boardSize; i++) {
            // 垂直线
            this.ctx.beginPath();
            this.ctx.moveTo(i * this.cellSize + this.cellSize / 2, this.cellSize / 2);
            this.ctx.lineTo(i * this.cellSize + this.cellSize / 2, (this.boardSize - 0.5) * this.cellSize + this.cellSize / 2);
            this.ctx.stroke();
            
            // 水平线
            this.ctx.beginPath();
            this.ctx.moveTo(this.cellSize / 2, i * this.cellSize + this.cellSize / 2);
            this.ctx.lineTo((this.boardSize - 0.5) * this.cellSize + this.cellSize / 2, i * this.cellSize + this.cellSize / 2);
            this.ctx.stroke();
        }
        
        // 绘制星位点
        const starPoints = [
            [3, 3], [3, 11], [7, 7], [11, 3], [11, 11]
        ];
        
        this.ctx.fillStyle = '#5D4037';
        for (const [x, y] of starPoints) {
            this.ctx.beginPath();
            this.ctx.arc(
                y * this.cellSize + this.cellSize / 2,
                x * this.cellSize + this.cellSize / 2,
                3,
                0,
                Math.PI * 2
            );
            this.ctx.fill();
        }
        
        // 绘制棋子
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] !== 0) {
                    this.drawStone(row, col, this.board[row][col]);
                }
            }
        }
        
        // 标记最后一步
        if (this.lastMove) {
            const { row, col } = this.lastMove;
            const x = col * this.cellSize + this.cellSize / 2;
            const y = row * this.cellSize + this.cellSize / 2;
            
            this.ctx.strokeStyle = '#ff5722';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(x, y, this.cellSize / 2 - 2, 0, Math.PI * 2);
            this.ctx.stroke();
        }
    }
    
    drawStone(row, col, player, opacity = 1) {
        const x = col * this.cellSize + this.cellSize / 2;
        const y = row * this.cellSize + this.cellSize / 2;
        const radius = this.cellSize / 2 - 3;
        
        this.ctx.globalAlpha = opacity;
        
        // 绘制棋子阴影
        this.ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        this.ctx.shadowBlur = 4;
        this.ctx.shadowOffsetX = 1;
        this.ctx.shadowOffsetY = 1;
        
        // 绘制棋子
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        
        if (player === 1) {
            // 黑子
            const gradient = this.ctx.createRadialGradient(x - 3, y - 3, 0, x, y, radius);
            gradient.addColorStop(0, '#444');
            gradient.addColorStop(1, '#000');
            this.ctx.fillStyle = gradient;
        } else {
            // 白子
            const gradient = this.ctx.createRadialGradient(x - 3, y - 3, 0, x, y, radius);
            gradient.addColorStop(0, '#fff');
            gradient.addColorStop(1, '#ddd');
            this.ctx.fillStyle = gradient;
        }
        
        this.ctx.fill();
        
        // 重置阴影
        this.ctx.shadowColor = 'transparent';
        this.ctx.shadowBlur = 0;
        this.ctx.shadowOffsetX = 0;
        this.ctx.shadowOffsetY = 0;
        
        this.ctx.globalAlpha = 1;
    }
    
    drawAnimatingStone(row, col, player) {
        const stone = this.animatingStones.find(s => s.row === row && s.col === col);
        if (!stone) return;
        
        const x = col * this.cellSize + this.cellSize / 2;
        const y = row * this.cellSize + this.cellSize / 2;
        const radius = this.cellSize / 2 - 3;
        
        // 根据动画进度调整大小
        const animatedRadius = radius * (0.5 + stone.progress * 0.5);
        const opacity = stone.progress;
        
        this.ctx.globalAlpha = opacity;
        
        // 绘制棋子
        this.ctx.beginPath();
        this.ctx.arc(x, y, animatedRadius, 0, Math.PI * 2);
        
        if (player === 1) {
            // 黑子
            const gradient = this.ctx.createRadialGradient(x - 3, y - 3, 0, x, y, animatedRadius);
            gradient.addColorStop(0, '#444');
            gradient.addColorStop(1, '#000');
            this.ctx.fillStyle = gradient;
        } else {
            // 白子
            const gradient = this.ctx.createRadialGradient(x - 3, y - 3, 0, x, y, animatedRadius);
            gradient.addColorStop(0, '#fff');
            gradient.addColorStop(1, '#ddd');
            this.ctx.fillStyle = gradient;
        }
        
        this.ctx.fill();
        
        this.ctx.globalAlpha = 1;
    }
    
    drawStonePreview(row, col, player) {
        this.drawStone(row, col, player, 0.5);
    }
    
    checkWin(row, col, player) {
        // 检查四个方向：横向、纵向、主对角线、副对角线
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 主对角线
            [1, -1]   // 副对角线
        ];
        
        for (const [dx, dy] of directions) {
            let count = 1;
            
            // 正向检查
            let i = row + dx;
            let j = col + dy;
            while (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === player) {
                count++;
                i += dx;
                j += dy;
            }
            
            // 反向检查
            i = row - dx;
            j = col - dy;
            while (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === player) {
                count++;
                i -= dx;
                j -= dy;
            }
            
            if (count >= 5) {
                return true;
            }
        }
        
        return false;
    }
    
    checkDraw() {
        // 检查棋盘是否已满
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === 0) {
                    return false;
                }
            }
        }
        return true;
    }
    
    aiMove() {
        if (this.gameOver) return;
        
        const move = this.calculateAIMove();
        if (move) {
            setTimeout(() => {
                this.placeStone(move.row, move.col, 2);
                
                // 检查AI是否获胜
                if (this.checkWin(move.row, move.col, 2)) {
                    this.endGame(2);
                } else if (this.checkDraw()) {
                    this.endGame(0); // 平局
                } else {
                    // 切换玩家
                    this.currentPlayer = 1;
                    this.updateStatus();
                }
            }, 500);
        }
    }
    
    calculateAIMove() {
        const availableMoves = [];
        
        // 收集所有可用位置
        for (let row = 0; row < this.boardSize; row++) {
            for (let col = 0; col < this.boardSize; col++) {
                if (this.board[row][col] === 0) {
                    availableMoves.push({ row, col });
                }
            }
        }
        
        if (availableMoves.length === 0) return null;
        
        let bestMove;
        
        switch (this.aiDifficulty) {
            case 'easy':
                // 简单：随机选择
                bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
                break;
                
            case 'medium':
                // 中等：评估位置
                bestMove = this.evaluateMoves(availableMoves, 2, 1);
                break;
                
            case 'hard':
                // 困难：更深入的评估
                bestMove = this.evaluateMoves(availableMoves, 3, 2);
                break;
                
            default:
                bestMove = availableMoves[0];
        }
        
        return bestMove;
    }
    
    evaluateMoves(moves, aiDepth, player) {
        let bestMove = moves[0];
        let bestScore = -Infinity;
        
        for (const move of moves) {
            // 模拟落子
            this.board[move.row][move.col] = player;
            let score = this.evaluatePosition(move.row, move.col, player);
            
            // 检查是否能立即获胜
            if (this.checkWin(move.row, move.col, player)) {
                score = 10000;
            }
            
            // 检查是否需要阻止对手获胜
            this.board[move.row][move.col] = player === 1 ? 2 : 1;
            if (this.checkWin(move.row, move.col, player === 1 ? 2 : 1)) {
                score = 9000;
            }
            
            // 撤销模拟
            this.board[move.row][move.col] = 0;
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = move;
            }
        }
        
        return bestMove;
    }
    
    evaluatePosition(row, col, player) {
        const directions = [
            [0, 1],   // 水平
            [1, 0],   // 垂直
            [1, 1],   // 主对角线
            [1, -1]   // 副对角线
        ];
        
        let score = 0;
        
        for (const [dx, dy] of directions) {
            let count = 0;
            let openEnds = 0;
            
            // 正向检查
            let i = row + dx;
            let j = col + dy;
            while (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === player) {
                count++;
                i += dx;
                j += dy;
            }
            
            if (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === 0) {
                openEnds++;
            }
            
            // 反向检查
            i = row - dx;
            j = col - dy;
            while (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === player) {
                count++;
                i -= dx;
                j -= dy;
            }
            
            if (i >= 0 && i < this.boardSize && j >= 0 && j < this.boardSize && this.board[i][j] === 0) {
                openEnds++;
            }
            
            // 根据连子数和开放端数计算分数
            if (count >= 4) score += 1000;
            else if (count === 3) {
                if (openEnds === 2) score += 500;
                else if (openEnds === 1) score += 100;
            }
            else if (count === 2) {
                if (openEnds === 2) score += 50;
                else if (openEnds === 1) score += 10;
            }
            else if (count === 1 && openEnds > 0) {
                score += openEnds;
            }
        }
        
        // 中心位置加分
        const centerDistance = Math.abs(row - 7) + Math.abs(col - 7);
        score += (14 - centerDistance) * 2;
        
        return score;
    }
    
    endGame(winner) {
        this.gameOver = true;
        const gameResult = document.getElementById('gameResult');
        const resultMessage = gameResult.querySelector('div');
        
        // 显示游戏结果
        gameResult.classList.remove('hidden');
        
        if (winner === 0) {
            // 平局
            resultMessage.textContent = '平局！';
            resultMessage.className = 'py-3 px-4 rounded-lg font-bold text-lg draw-message';
            this.playDrawSound();
        } else if (winner === 1) {
            // 玩家获胜
            resultMessage.textContent = '恭喜你赢了！';
            resultMessage.className = 'py-3 px-4 rounded-lg font-bold text-lg win-message';
            this.playWinSound();
        } else {
            // AI获胜
            resultMessage.textContent = 'AI获胜，再接再厉！';
            resultMessage.className = 'py-3 px-4 rounded-lg font-bold text-lg lose-message';
            this.playLoseSound();
        }
    }
    
    newGame() {
        // 重置游戏状态
        this.board = Array(this.boardSize).fill().map(() => Array(this.boardSize).fill(0));
        this.currentPlayer = this.aiFirst ? 2 : 1;
        this.gameOver = false;
        this.moveHistory = [];
        this.lastMove = null;
        this.animatingStones = [];
        
        // 隐藏游戏结果
        document.getElementById('gameResult').classList.add('hidden');
        
        // 禁用悔棋按钮
        document.getElementById('undoBtn').disabled = true;
        
        // 重绘棋盘
        this.drawBoard();
        this.updateStatus();
        
        // 如果AI先手
        if (this.aiFirst) {
            setTimeout(() => this.aiMove(), 500);
        }
    }
    
    undo() {
        // 悔棋：撤销最后一步
        if (this.moveHistory.length < 2 || this.gameOver) return;
        
        // 撤销两步（玩家和AI各一步）
        for (let i = 0; i < 2; i++) {
            const lastMove = this.moveHistory.pop();
            if (lastMove) {
                this.board[lastMove.row][lastMove.col] = 0;
            }
        }
        
        // 更新最后一步
        this.lastMove = this.moveHistory.length > 0 ? 
            this.moveHistory[this.moveHistory.length - 1] : null;
        
        // 恢复玩家回合
        this.currentPlayer = 1;
        
        // 重绘棋盘
        this.drawBoard();
        this.updateStatus();
        
        // 如果没有历史记录了，禁用悔棋
        if (this.moveHistory.length === 0) {
            document.getElementById('undoBtn').disabled = true;
        }
    }
    
    updateStatus() {
        const statusElement = document.getElementById('gameStatus');
        const playerElement = document.getElementById('currentPlayer');
        
        if (this.gameOver) {
            statusElement.className = 'text-center py-2 px-4 rounded-md bg-gray-100 font-medium hidden';
        } else {
            statusElement.classList.remove('hidden');
            
            if (this.currentPlayer === 1) {
                playerElement.textContent = '黑子';
                playerElement.className = 'player-black';
            } else {
                playerElement.textContent = '白子';
                playerElement.className = 'player-white';
            }
        }
    }
    
    openSettings() {
        document.getElementById('settingsModal').classList.remove('hidden');
        
        // 设置当前设置
        document.querySelector(`input[name="firstPlayer"][value="${this.aiFirst ? 'ai' : 'human'}"]`).checked = true;
        document.getElementById('soundToggle').checked = this.soundEnabled;
    }
    
    closeSettings() {
        document.getElementById('settingsModal').classList.add('hidden');
    }
    
    saveSettings() {
        // 保存设置
        this.aiFirst = document.querySelector('input[name="firstPlayer"]:checked').value === 'ai';
        this.soundEnabled = document.getElementById('soundToggle').checked;
        
        // 关闭模态框
        this.closeSettings();
        
        // 应用设置
        this.newGame();
    }
    
    // 音效方法
    playPlaceStoneSound() {
        if (!this.soundEnabled) return;
        
        // 使用Web Audio API生成简单的音效
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 600;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
    }
    
    playWinSound() {
        if (!this.soundEnabled) return;
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C, E, G, C (高八度)
        
        notes.forEach((frequency, index) => {
            setTimeout(() => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = frequency;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.5);
            }, index * 100);
        });
    }
    
    playLoseSound() {
        if (!this.soundEnabled) return;
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const notes = [440, 415.30, 392, 369.99]; // A, G#, G, F#
        
        notes.forEach((frequency, index) => {
            setTimeout(() => {
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = frequency;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
            }, index * 150);
        });
    }
    
    playDrawSound() {
        if (!this.soundEnabled) return;
        
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = 300;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.3);
    }
}

// 初始化游戏
document.addEventListener('DOMContentLoaded', () => {
    const game = new WuziqiGame();
});