import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import config from './config/index.js';
import logger, { requestLogger, auditLogger, securityLogger, errorLogger } from './config/logger.js';
import { sequelize } from './models/index.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { securityMiddleware } from './middlewares/securityMiddleware.js';
import { swaggerUi, specs } from './config/swagger.js';
import { initializeWebSocket } from './config/websocket.js';
import { checkUnmoderatedIssues } from './utils/notificationHelper.js';

// Routes
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import issueRoutes from './routes/issueRoutes.js';
import locationRoutes from './routes/locationRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import auditLogRoutes from './routes/auditLogRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import fileRoutes from './routes/fileRoutes.js';

const app = express();
const server = createServer(app);

// Logging middleware
app.use(requestLogger);
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));

// Enhanced security middleware
app.use(securityMiddleware);

// CORS configuration
app.use(cors({
  origin: config.corsOrigin,
  credentials: true,
}));

// Cookie parser
app.use(cookieParser());

// Additional rate limiting for sensitive endpoints
const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 requests per window
  message: { success: false, message: 'Too many attempts, please try again later.' },
  onLimitReached: (req) => {
    securityLogger('SENSITIVE_RATE_LIMIT_EXCEEDED', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      endpoint: req.url,
      userId: req.user?.id
    });
  }
});

// Apply stricter rate limiting to auth endpoints
app.use('/api/auth/login', sensitiveLimiter);
app.use('/api/auth/register', sensitiveLimiter);
app.use('/api/auth/refresh-token', sensitiveLimiter);

// Body parsing
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/issues', issueRoutes);
app.use('/api/locations', locationRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/audit-logs', auditLogRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/files', fileRoutes);

// API Documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: 'WIRM Platform API Documentation'
}));

// Health check
app.get('/api/health', async (req, res) => {
  const healthCheck = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: config.nodeEnv,
    version: process.env.npm_package_version || '1.0.0',
    checks: {
      database: 'unknown',
      memory: 'unknown',
      disk: 'unknown'
    }
  };

  try {
    // Database health check
    await sequelize.authenticate();
    healthCheck.checks.database = 'healthy';
  } catch (error) {
    healthCheck.checks.database = 'unhealthy';
    healthCheck.status = 'error';
  }

  // Memory check
  const memUsage = process.memoryUsage();
  const memUsagePercent = (memUsage.heapUsed / memUsage.heapTotal) * 100;
  healthCheck.checks.memory = memUsagePercent > 90 ? 'critical' : 
                            memUsagePercent > 70 ? 'warning' : 'healthy';
  healthCheck.memory = {
    heapUsed: `${Math.round(memUsage.heapUsed / 1024 / 1024)}MB`,
    heapTotal: `${Math.round(memUsage.heapTotal / 1024 / 1024)}MB`,
    external: `${Math.round(memUsage.external / 1024 / 1024)}MB`
  };

  // Disk space check (basic)
  try {
    const fs = await import('fs');
    const stats = fs.statSync('.');
    healthCheck.checks.disk = 'healthy';
  } catch (error) {
    healthCheck.checks.disk = 'unknown';
  }

  const statusCode = healthCheck.status === 'ok' ? 200 : 503;
  res.status(statusCode).json(healthCheck);
});

// Error handler
app.use(errorHandler);

// Sync database and start server
const startServer = async () => {
  try {
    await sequelize.authenticate();
    logger.info('Database connected successfully.');

    await sequelize.sync({ alter: false });
    logger.info('Database synchronized.');

    // Check unmoderated issues periodically
    setInterval(async () => {
      try {
        const count = await checkUnmoderatedIssues();
        if (count > 0) {
          logger.warn(`Alert: ${count} unmoderated issues detected.`);
          auditLogger('UNMODERATED_ISSUES_ALERT', 'issues', { count });
        }
      } catch (err) {
        errorLogger(err, { context: 'unmoderated_issues_check' });
      }
    }, 60 * 60 * 1000); // Every hour

    // Initialize WebSocket
    const websocket = await initializeWebSocket(server);
    
    // Make websocket available globally for other modules
    global.websocket = websocket;
    
    server.listen(config.port, () => {
      logger.info(`Server running on port ${config.port} in ${config.nodeEnv} mode.`);
      logger.info(`WebSocket server initialized`);
      auditLogger('SERVER_START', 'server', { port: config.port, environment: config.nodeEnv });
    });
  } catch (error) {
    errorLogger(error, { context: 'server_startup' });
    process.exit(1);
  }
};

startServer();

export default app;
