import app from './app.js';
import { prisma } from './lib/prisma.js';
import { logInfo, logError } from './utils/logger.js';

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Start server
const server = app.listen(PORT, () => {
  logInfo('Server', `Server running in ${NODE_ENV} mode on port ${PORT}`);
  logInfo('Server', `Health check: http://localhost:${PORT}/health`);
  logInfo('Server', `API Base: http://localhost:${PORT}/api`);
});

// Graceful shutdown
const shutdown = async () => {
  logInfo('Server', 'Shutting down gracefully...');
  
  // Close server
  server.close(async () => {
    logInfo('Server', 'HTTP server closed');
    
    // Close database connection
    await prisma.$disconnect();
    logInfo('Server', 'Database connection closed');
    
    process.exit(0);
  });
  
  // Force shutdown after 10 seconds
  setTimeout(() => {
    logError('Server', 'Forcing shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Handle shutdown signals
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

// Handle uncaught errors
process.on('uncaughtException', (error) => {
  logError('Server', 'Uncaught Exception', { error: error.message });
  shutdown();
});

process.on('unhandledRejection', (reason, promise) => {
  logError('Server', 'Unhandled Rejection', { reason: String(reason) });
  shutdown();
});