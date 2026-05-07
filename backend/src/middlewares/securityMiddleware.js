import helmet from 'helmet';
import { securityLogger } from '../config/logger.js';

// Content Security Policy configuration
const cspDirectives = {
  defaultSrc: ["'self'"],
  styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
  scriptSrc: ["'self'", "'strict-dynamic'"],
  imgSrc: ["'self'", "data:", "https:", "blob:"],
  fontSrc: ["'self'", "https://fonts.gstatic.com"],
  connectSrc: ["'self'", "https://api.example.com"],
  mediaSrc: ["'self'"],
  objectSrc: ["'none'"],
  childSrc: ["'self'"],
  frameSrc: ["'none'"],
  workerSrc: ["'self'", "blob:"],
  manifestSrc: ["'self'"],
  upgradeInsecureRequests: []
};

// Custom security headers
const customHeaders = (req, res, next) => {
  // Remove server information
  res.removeHeader('X-Powered-By');
  
  // Add security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 
    'geolocation=(), microphone=(), camera=(), payment=(), usb=(), magnetometer=(), gyroscope=()'
  );
  
  // Cache control for API endpoints
  if (req.path.startsWith('/api/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  
  // Log suspicious requests
  const suspiciousPatterns = [
    /\.\./,  // Directory traversal
    /<script/i,  // XSS attempts
    /union.*select/i,  // SQL injection attempts
    /javascript:/i,  // JavaScript protocol
    /data:.*script/i  // Data URI script attempts
  ];
  
  const isSuspicious = suspiciousPatterns.some(pattern => 
    pattern.test(req.url) || pattern.test(JSON.stringify(req.body))
  );
  
  if (isSuspicious) {
    securityLogger('SUSPICIOUS_REQUEST', {
      url: req.url,
      method: req.method,
      ip: req.ip,
      userAgent: req.get('User-Agent'),
      body: req.body
    });
  }
  
  next();
};

// Input validation middleware
const validateInput = (req, res, next) => {
  // Check for common attack patterns
  const sqlInjectionPatterns = [
    /(\b(union|select|insert|update|delete|drop|create|alter|exec|execute)\b)/i,
    /(--|\#|\/\*|\*\/)/,
    /(\b(or|and)\b.*\b(=|like)\b)/i
  ];
  
  const xssPatterns = [
    /<script[^>]*>.*?<\/script>/gi,
    /javascript:/gi,
    /on\w+\s*=/gi,
    /<iframe[^>]*>/gi
  ];
  
  const checkString = (str) => {
    if (typeof str !== 'string') return false;
    
    return sqlInjectionPatterns.some(pattern => pattern.test(str)) ||
           xssPatterns.some(pattern => pattern.test(str));
  };
  
  const checkObject = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'string' && checkString(obj[key])) {
        return true;
      } else if (typeof obj[key] === 'object' && checkObject(obj[key])) {
        return true;
      }
    }
    return false;
  };
  
  // Check URL parameters
  if (checkObject(req.query)) {
    securityLogger('MALICIOUS_INPUT_DETECTED', {
      type: 'query',
      url: req.url,
      ip: req.ip,
      query: req.query
    });
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid input detected' 
    });
  }
  
  // Check request body
  if (req.body && checkObject(req.body)) {
    securityLogger('MALICIOUS_INPUT_DETECTED', {
      type: 'body',
      url: req.url,
      ip: req.ip,
      body: req.body
    });
    return res.status(400).json({ 
      success: false, 
      message: 'Invalid input detected' 
    });
  }
  
  next();
};

// Rate limiting per user
const createUserRateLimit = (windowMs = 15 * 60 * 1000, max = 100) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const userId = req.user?.id || req.ip;
    const now = Date.now();
    const windowStart = now - windowMs;
    
    // Clean old entries
    if (requests.has(userId)) {
      requests.set(userId, requests.get(userId).filter(time => time > windowStart));
    } else {
      requests.set(userId, []);
    }
    
    const userRequests = requests.get(userId);
    
    if (userRequests.length >= max) {
      securityLogger('USER_RATE_LIMIT_EXCEEDED', {
        userId,
        ip: req.ip,
        endpoint: req.url,
        requestCount: userRequests.length
      });
      
      return res.status(429).json({
        success: false,
        message: 'Too many requests, please try again later.'
      });
    }
    
    userRequests.push(now);
    next();
  };
};

// IP whitelist/blacklist middleware
const ipFilter = (whitelist = [], blacklist = []) => {
  return (req, res, next) => {
    const clientIP = req.ip || req.connection.remoteAddress;
    
    // Check blacklist first
    if (blacklist.includes(clientIP)) {
      securityLogger('BLACKLISTED_IP_ATTEMPT', {
        ip: clientIP,
        url: req.url,
        userAgent: req.get('User-Agent')
      });
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    // Check whitelist if it's not empty
    if (whitelist.length > 0 && !whitelist.includes(clientIP)) {
      securityLogger('NON_WHITELISTED_IP_ATTEMPT', {
        ip: clientIP,
        url: req.url,
        userAgent: req.get('User-Agent')
      });
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }
    
    next();
  };
};

// Security middleware composition
export const securityMiddleware = [
  helmet({
    contentSecurityPolicy: {
      directives: cspDirectives
    },
    crossOriginEmbedderPolicy: false,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true
    }
  }),
  customHeaders,
  validateInput,
  createUserRateLimit()
];

export { ipFilter, createUserRateLimit };
