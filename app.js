const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Keep track of active connections for graceful shutdown
let server;
let connections = [];

// Routes
app.get('/', (req, res) => {
  res.json({
    message: 'Docker Signal Test App',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    pid: process.pid
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

app.get('/long-running', (req, res) => {
  // Simulate a long-running request
  setTimeout(() => {
    res.json({
      message: 'Long running request completed',
      timestamp: new Date().toISOString()
    });
  }, 10000); // 10 seconds
});

// Start server
server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Process ID: ${process.pid}`);
  console.log(`⏰ Started at: ${new Date().toISOString()}`);
});

// Track connections for graceful shutdown
server.on('connection', (socket) => {
  connections.push(socket);
  socket.on('close', () => {
    connections = connections.filter(conn => conn !== socket);
  });
});

// Signal handlers for graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`\n🛑 Received ${signal}. Starting graceful shutdown...`);
  
  // Stop accepting new connections
  server.close(() => {
    console.log('✅ HTTP server closed');
    
    // Close all existing connections
    connections.forEach(socket => {
      socket.destroy();
    });
    
    console.log('✅ All connections closed');
    console.log('👋 Graceful shutdown completed');
    process.exit(0);
  });
  
  // Force close after 10 seconds
  setTimeout(() => {
    console.log('⚠️  Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Handle different signals
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGHUP', () => gracefulShutdown('SIGHUP'));

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('💥 Uncaught Exception:', err);
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('UNHANDLED_REJECTION');
});

// Log when the process is about to exit
process.on('exit', (code) => {
  console.log(`🏁 Process exiting with code: ${code}`);
});

console.log('🔧 Signal handlers registered');
console.log('📝 Available endpoints:');
console.log('   GET / - Basic info');
console.log('   GET /health - Health check');
console.log('   GET /long-running - Long running request (10s)');
console.log('💡 Use Ctrl+C or docker stop to test signal handling');
