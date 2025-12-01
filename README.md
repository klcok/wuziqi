# 五子棋游戏 (Gomoku Game)

一个基于Node.js的纯静态网页版五子棋游戏，支持人机对战和多种难度级别。

## 功能特点

- 🎮 纯前端实现，无需后端API
- 🤖 AI对手，支持三种难度级别
- 📱 响应式设计，适配各种屏幕尺寸
- 🎨 现代化UI设计，使用Tailwind CSS
- 🔄 支持悔棋和重新开始
- 📊 实时游戏状态显示

## 技术栈

- **前端**: HTML5 Canvas, JavaScript (ES6+), Tailwind CSS
- **后端**: Node.js + Express.js (静态文件服务)
- **部署**: 静态网站，可部署到任何静态托管服务

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动服务

```bash
npm start
```

游戏将在 `http://localhost:3000` 启动。

### 开发模式

```bash
npm run dev
```

## 游戏玩法

1. 黑棋先行，点击棋盘落子
2. 五子连成一线即可获胜
3. 可选择AI难度：简单、中等、困难
4. 支持悔棋操作

## 项目结构

```
wuziqi/
├── client/                 # 客户端文件
│   ├── index.html         # 主页面
│   ├── styles.css         # 样式文件
│   └── game.js            # 游戏逻辑
├── server.js              # Express服务器
├── package.json           # 项目配置
└── README.md              # 项目文档
```

## AI算法

AI对手使用评分算法，考虑以下因素：
- 连子数量
- 活子/死子
- 位置重要性
- 威胁与防守

## 部署到EdgeOne Pages

1. 创建EdgeOne Pages项目
2. 上传静态文件
3. 配置自定义域名（可选）

## 许可证

MIT License