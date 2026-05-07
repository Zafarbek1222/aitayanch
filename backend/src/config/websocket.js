import { Server } from 'socket.io';
import { createClient } from 'redis';
import jwt from 'jsonwebtoken';
import logger, { auditLogger, securityLogger } from './logger.js';
import config from './index.js';

// Redis client for Socket.IO adapter
let redisClient;

// Initialize Redis connection
const initRedis = async () => {
  try {
    redisClient = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 3) {
            logger.warn('Redis: max retries reached, giving up');
            return new Error('Redis connection failed after 3 retries');
          }
          return Math.min(retries * 500, 2000);
        },
        connectTimeout: 3000,
      }
    });
    
    let errorLogged = false;
    redisClient.on('error', (err) => {
      if (!errorLogged) {
        logger.warn('Redis not available, using in-memory adapter');
        errorLogged = true;
      }
    });
    
    redisClient.on('connect', () => {
      logger.info('Redis connected successfully');
    });
    
    await redisClient.connect();
    return redisClient;
  } catch (error) {
    logger.warn('Redis not available, using in-memory adapter');
    return null;
  }
};

// Socket.IO server setup
export const setupWebSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: config.corsOrigin,
      credentials: true,
      methods: ['GET', 'POST']
    },
    transports: ['websocket', 'polling'],
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Store connected users
  const connectedUsers = new Map();
  
  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token || socket.handshake.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return next(new Error('Authentication token required'));
      }
      
      const decoded = jwt.verify(token, config.jwtSecret);
      socket.userId = decoded.id;
      socket.userRole = decoded.role;
      
      logger.info('WebSocket authenticated', {
        userId: socket.userId,
        socketId: socket.id,
        role: socket.userRole
      });
      
      next();
    } catch (error) {
      securityLogger('WEBSOCKET_AUTH_FAILED', {
        socketId: socket.id,
        error: error.message,
        ip: socket.handshake.address
      });
      next(new Error('Invalid authentication token'));
    }
  });

  // Handle connections
  io.on('connection', (socket) => {
    const userId = socket.userId;
    const userRole = socket.userRole;
    
    // Store user connection
    if (!connectedUsers.has(userId)) {
      connectedUsers.set(userId, new Set());
    }
    connectedUsers.get(userId).add(socket.id);
    
    logger.info('User connected via WebSocket', {
      userId,
      socketId: socket.id,
      role: userRole,
      totalConnections: connectedUsers.size
    });
    
    // Join user-specific room
    socket.join(`user:${userId}`);
    
    // Join role-specific rooms
    socket.join(`role:${userRole}`);
    
    // Join staff room if user is staff
    if (userRole === 'staff' || userRole === 'super_admin') {
      socket.join('staff');
    }
    
    // Handle joining issue-specific rooms
    socket.on('join-issue', (issueId) => {
      if (typeof issueId === 'number' && issueId > 0) {
        socket.join(`issue:${issueId}`);
        logger.info('User joined issue room', {
          userId,
          issueId,
          socketId: socket.id
        });
      }
    });
    
    // Handle leaving issue-specific rooms
    socket.on('leave-issue', (issueId) => {
      if (typeof issueId === 'number' && issueId > 0) {
        socket.leave(`issue:${issueId}`);
        logger.info('User left issue room', {
          userId,
          issueId,
          socketId: socket.id
        });
      }
    });
    
    // Handle real-time notifications
    socket.on('mark-notification-read', async (notificationId) => {
      try {
        // Emit to all user's connections
        io.to(`user:${userId}`).emit('notification-marked-read', {
          notificationId,
          timestamp: new Date().toISOString()
        });
        
        auditLogger('NOTIFICATION_MARKED_READ', 'notification', {
          userId,
          notificationId,
          socketId: socket.id
        });
      } catch (error) {
        logger.error('Error marking notification as read:', error);
        socket.emit('error', { message: 'Failed to mark notification as read' });
      }
    });
    
    // Handle typing indicators for issue notes
    socket.on('typing-start', (data) => {
      const { issueId } = data;
      if (issueId) {
        socket.to(`issue:${issueId}`).emit('user-typing', {
          userId,
          issueId,
          isTyping: true
        });
      }
    });
    
    socket.on('typing-stop', (data) => {
      const { issueId } = data;
      if (issueId) {
        socket.to(`issue:${issueId}`).emit('user-typing', {
          userId,
          issueId,
          isTyping: false
        });
      }
    });
    
    // Handle disconnection
    socket.on('disconnect', (reason) => {
      // Remove user connection
      if (connectedUsers.has(userId)) {
        connectedUsers.get(userId).delete(socket.id);
        if (connectedUsers.get(userId).size === 0) {
          connectedUsers.delete(userId);
        }
      }
      
      logger.info('User disconnected from WebSocket', {
        userId,
        socketId: socket.id,
        reason,
        remainingConnections: connectedUsers.size
      });
      
      auditLogger('WEBSOCKET_DISCONNECT', 'websocket', {
        userId,
        socketId: socket.id,
        reason
      });
    });
    
    // Handle errors
    socket.on('error', (error) => {
      logger.error('WebSocket error:', {
        error: error.message,
        userId,
        socketId: socket.id
      });
    });
  });

  // Return io instance and helper functions
  return {
    io,
    
    // Helper function to send notifications to specific users
    sendToUser: (userId, event, data) => {
      io.to(`user:${userId}`).emit(event, {
        ...data,
        timestamp: new Date().toISOString()
      });
    },
    
    // Helper function to send to all staff
    sendToStaff: (event, data) => {
      io.to('staff').emit(event, {
        ...data,
        timestamp: new Date().toISOString()
      });
    },
    
    // Helper function to send to issue participants
    sendToIssue: (issueId, event, data) => {
      io.to(`issue:${issueId}`).emit(event, {
        ...data,
        timestamp: new Date().toISOString()
      });
    },
    
    // Helper function to send to all users
    broadcast: (event, data) => {
      io.emit(event, {
        ...data,
        timestamp: new Date().toISOString()
      });
    },
    
    // Get connected users count
    getConnectedUsersCount: () => connectedUsers.size,
    
    // Check if user is online
    isUserOnline: (userId) => connectedUsers.has(userId),
    
    // Get user connections
    getUserConnections: (userId) => {
      return connectedUsers.get(userId)?.size || 0;
    }
  };
};

// Initialize WebSocket with Redis adapter if available
export const initializeWebSocket = async (httpServer) => {
  const redis = await initRedis();
  const websocketSetup = setupWebSocket(httpServer);
  
  if (redis) {
    logger.info('WebSocket initialized with Redis adapter');
  } else {
    logger.info('WebSocket initialized with in-memory adapter');
  }
  
  return websocketSetup;
};
