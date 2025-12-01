const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

// 启动服务器并获取端口号
const serverProcess = spawn('node', ['server.js'], {
  stdio: 'pipe',
  cwd: __dirname
});

let serverPort = null;

serverProcess.stdout.on('data', (data) => {
  const output = data.toString();
  console.log(output);
  
  // 捕获端口号
  const portMatch = output.match(/服务器运行在端口 (\d+)/);
  if (portMatch && !serverPort) {
    serverPort = portMatch[1];
    
    // 将端口号写入文件，供前端使用
    fs.writeFileSync(
      path.join(__dirname, 'client', 'src', 'serverPort.js'),
      `export const SERVER_PORT = ${serverPort};\n`
    );
    
    console.log(`服务器已启动在端口 ${serverPort}`);
  }
});

serverProcess.stderr.on('data', (data) => {
  console.error(`错误: ${data}`);
});

serverProcess.on('close', (code) => {
  console.log(`服务器进程退出，代码: ${code}`);
});