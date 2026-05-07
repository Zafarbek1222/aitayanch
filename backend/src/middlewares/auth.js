import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import config from '../config/index.js';
import { User, RefreshToken } from '../models/index.js';
import { securityLogger } from '../config/logger.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      securityLogger('MISSING_AUTH_HEADER', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        endpoint: req.url,
        method: req.method
      });
      return res.status(401).json({ success: false, message: 'Access token required' });
    }

    const token = authHeader.split(' ')[1];
    
    // Basic token format validation
    if (token.length < 10 || token.split('.').length !== 3) {
      securityLogger('INVALID_TOKEN_FORMAT', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        endpoint: req.url,
        tokenLength: token.length
      });
      return res.status(401).json({ success: false, message: 'Invalid token format' });
    }

    const decoded = jwt.verify(token, config.jwt.accessSecret);
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] },
    });

    if (!user || !user.isActive) {
      securityLogger('INVALID_USER_ATTEMPT', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        endpoint: req.url,
        userId: decoded.id,
        userExists: !!user,
        userActive: user?.isActive
      });
      return res.status(401).json({ success: false, message: 'Invalid or inactive user' });
    }

    // Check for suspicious activity - multiple failed attempts
    const failedAttempts = await getFailedAttempts(req.ip);
    if (failedAttempts > 5) {
      securityLogger('SUSPICIOUS_ACTIVITY_DETECTED', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        endpoint: req.url,
        failedAttempts
      });
      return res.status(429).json({ success: false, message: 'Too many failed attempts. Please try again later.' });
    }

    // Update last activity timestamp
    await user.update({ lastLogin: new Date() });
    
    req.user = user;
    req.tokenInfo = {
      issuedAt: decoded.iat,
      expiresAt: decoded.exp,
      tokenId: decoded.jti || crypto.randomUUID()
    };
    
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      await recordFailedAttempt(req.ip);
      return res.status(401).json({ success: false, message: 'Token expired', code: 'TOKEN_EXPIRED' });
    }
    if (error.name === 'JsonWebTokenError') {
      await recordFailedAttempt(req.ip);
      securityLogger('JWT_VERIFICATION_FAILED', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        endpoint: req.url,
        error: error.message
      });
    }
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Insufficient permissions' });
    }
    next();
  };
};

// Helper functions for tracking failed attempts
const failedAttempts = new Map();

const getFailedAttempts = async (ip) => {
  const attempts = failedAttempts.get(ip) || [];
  const now = Date.now();
  const recentAttempts = attempts.filter(time => now - time < 15 * 60 * 1000); // Last 15 minutes
  failedAttempts.set(ip, recentAttempts);
  return recentAttempts.length;
};

const recordFailedAttempt = async (ip) => {
  const attempts = failedAttempts.get(ip) || [];
  attempts.push(Date.now());
  failedAttempts.set(ip, attempts);
};

export const generateTokens = async (user) => {
  const tokenId = crypto.randomUUID();
  
  const accessToken = jwt.sign(
    { 
      id: user.id, 
      role: user.role, 
      phone: user.phone,
      jti: tokenId,
      iat: Math.floor(Date.now() / 1000)
    },
    config.jwt.accessSecret,
    { expiresIn: config.jwt.accessExpiry }
  );

  const refreshToken = jwt.sign(
    { 
      id: user.id,
      jti: tokenId,
      type: 'refresh'
    },
    config.jwt.refreshSecret,
    { expiresIn: config.jwt.refreshExpiry }
  );

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await RefreshToken.create({
    token: refreshToken,
    userId: user.id,
    expiresAt,
  });

  securityLogger('TOKENS_GENERATED', {
    userId: user.id,
    tokenId,
    ip: 'system' // This will be called from various contexts
  });

  return { accessToken, refreshToken };
};

export const refreshAccessToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    if (!refreshToken) {
      securityLogger('MISSING_REFRESH_TOKEN', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        endpoint: req.url
      });
      return res.status(401).json({ success: false, message: 'Refresh token required' });
    }

    const storedToken = await RefreshToken.findOne({
      where: { token: refreshToken, isRevoked: false },
    });

    if (!storedToken) {
      securityLogger('INVALID_REFRESH_TOKEN', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        endpoint: req.url
      });
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    if (new Date() > new Date(storedToken.expiresAt)) {
      await storedToken.update({ isRevoked: true });
      securityLogger('EXPIRED_REFRESH_TOKEN', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: storedToken.userId
      });
      return res.status(401).json({ success: false, message: 'Refresh token expired' });
    }

    const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
    const user = await User.findByPk(decoded.id);

    if (!user || !user.isActive) {
      securityLogger('REFRESH_TOKEN_INVALID_USER', {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        userId: decoded.id,
        userExists: !!user,
        userActive: user?.isActive
      });
      return res.status(401).json({ success: false, message: 'Invalid user' });
    }

    // Revoke all existing refresh tokens for this user for better security
    await RefreshToken.update(
      { isRevoked: true },
      { 
        where: { 
          userId: user.id, 
          isRevoked: false,
          id: { [require('sequelize').Op.ne]: storedToken.id }
        } 
      }
    );

    await storedToken.update({ isRevoked: true });
    const tokens = await generateTokens(user);

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    securityLogger('TOKEN_REFRESHED', {
      userId: user.id,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });

    return res.json({
      success: true,
      data: { 
        accessToken: tokens.accessToken, 
        user: { 
          id: user.id, 
          name: user.name, 
          role: user.role, 
          phone: user.phone, 
          email: user.email, 
          onboardingCompleted: user.onboardingCompleted, 
          locationId: user.locationId 
        } 
      },
    });
  } catch (error) {
    securityLogger('REFRESH_TOKEN_ERROR', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      error: error.message
    });
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
};

export const logout = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    let userId = null;
    
    if (refreshToken) {
      // Get user ID before revoking token for logging
      try {
        const decoded = jwt.verify(refreshToken, config.jwt.refreshSecret);
        userId = decoded.id;
      } catch (error) {
        // Token is invalid, proceed with logout
      }
      
      await RefreshToken.update({ isRevoked: true }, { where: { token: refreshToken } });
    }
    
    // Clear all cookies
    res.clearCookie('refreshToken', {
      httpOnly: true,
      secure: config.nodeEnv === 'production',
      sameSite: 'strict'
    });
    
    // Clear any failed attempts for this IP on successful logout
    if (req.ip) {
      failedAttempts.delete(req.ip);
    }
    
    securityLogger('USER_LOGOUT', {
      userId,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    });
    
    return res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) {
    securityLogger('LOGOUT_ERROR', {
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      error: error.message
    });
    return res.status(500).json({ success: false, message: 'Logout failed' });
  }
};

// Additional security middleware for session management
export const validateSession = async (req, res, next) => {
  try {
    if (!req.user || !req.tokenInfo) {
      return res.status(401).json({ success: false, message: 'Invalid session' });
    }
    
    // Check if session is too old (optional additional security)
    const sessionAge = Date.now() - (req.tokenInfo.issuedAt * 1000);
    const maxSessionAge = 8 * 60 * 60 * 1000; // 8 hours
    
    if (sessionAge > maxSessionAge) {
      securityLogger('SESSION_EXPIRED', {
        userId: req.user.id,
        ip: req.ip,
        sessionAge
      });
      return res.status(401).json({ 
        success: false, 
        message: 'Session expired, please login again',
        code: 'SESSION_EXPIRED'
      });
    }
    
    next();
  } catch (error) {
    securityLogger('SESSION_VALIDATION_ERROR', {
      ip: req.ip,
      error: error.message
    });
    return res.status(500).json({ success: false, message: 'Session validation failed' });
  }
};

// Middleware to check if user has permission to access specific resources
export const checkResourceOwnership = (resourceField = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    
    // Super admins can access everything
    if (req.user.role === 'super_admin') {
      return next();
    }
    
    // For staff, check if they have permission or if it's their resource
    const resourceId = req.params.id || req.body[resourceField] || req.query[resourceField];
    
    if (req.user.role === 'staff' && resourceId === req.user.id) {
      return next();
    }
    
    // Check if the resource belongs to the user
    if (req.user.role === 'user' && resourceId === req.user.id) {
      return next();
    }
    
    securityLogger('UNAUTHORIZED_RESOURCE_ACCESS', {
      userId: req.user.id,
      userRole: req.user.role,
      resourceId,
      endpoint: req.url,
      method: req.method
    });
    
    return res.status(403).json({ success: false, message: 'Access denied to this resource' });
  };
};
