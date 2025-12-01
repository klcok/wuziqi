const net = require('net');

// 查找可用端口
function findAvailablePort(startPort, callback) {
  const server = net.createServer();
  
  server.listen(startPort, () => {
    const port = server.address().port;
    server.close(() => {
      callback(null, port);
    });
  });
  
  server.on('error', () => {
    // 端口被占用，尝试下一个端口
    findAvailablePort(startPort + 1, callback);
  });
}

// 从6789开始查找可用端口
findAvailablePort(6789, (err, port) => {
  if (err) {
    console.error('Error finding port:', err);
    process.exit(1);
  }
  console.log(port);
});