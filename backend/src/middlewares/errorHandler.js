import config from '../config/index.js';
import { errorLogger, securityLogger } from '../config/logger.js';
import crypto from 'crypto';

export const errorHandler = (err, req, res, _next) => {
  let error = { ...err };
  error.message = err.message;

  // Log error with context
  const errorId = crypto.randomUUID();
  const errorContext = {
    errorId,
    method: req.method,
    url: req.url,
    ip: req.ip,
    userAgent: req.get('User-Agent'),
    userId: req.user?.id,
    body: req.body,
    query: req.query,
    params: req.params,
    stack: err.stack
  };

  // Handle specific error types
  if (err.name === 'ValidationError') {
    const message = 'Validation Error';
    const statusCode = 400;
    errorLogger(err, { ...errorContext, type: 'validation' });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      details: err.details || Object.values(err.errors).map(e => e.message),
      ...(config.nodeEnv === 'development' && { stack: err.stack })
    });
  }

  if (err.name === 'CastError') {
    const message = 'Resource not found';
    const statusCode = 404;
    errorLogger(err, { ...errorContext, type: 'cast_error' });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      ...(config.nodeEnv === 'development' && { stack: err.stack })
    });
  }

  if (err.code === 11000) {
    const message = 'Duplicate field value entered';
    const statusCode = 400;
    errorLogger(err, { ...errorContext, type: 'duplicate_field' });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      ...(config.nodeEnv === 'development' && { stack: err.stack })
    });
  }

  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token';
    const statusCode = 401;
    securityLogger('JWT_ERROR', { ...errorContext, error: err.message });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      code: 'INVALID_TOKEN'
    });
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired';
    const statusCode = 401;
    securityLogger('TOKEN_EXPIRED', { ...errorContext, error: err.message });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      code: 'TOKEN_EXPIRED'
    });
  }

  // Sequelize specific errors
  if (err.name === 'SequelizeValidationError') {
    const message = 'Validation Error';
    const statusCode = 400;
    const details = err.errors.map(e => ({
      field: e.path,
      message: e.message,
      value: e.value
    }));
    
    errorLogger(err, { ...errorContext, type: 'sequelize_validation', details });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      details,
      ...(config.nodeEnv === 'development' && { stack: err.stack })
    });
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    const message = 'Duplicate entry';
    const statusCode = 409;
    const field = err.errors[0]?.path;
    
    errorLogger(err, { ...errorContext, type: 'unique_constraint', field });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      field,
      ...(config.nodeEnv === 'development' && { stack: err.stack })
    });
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    const message = 'Invalid reference';
    const statusCode = 400;
    const field = err.index;
    
    errorLogger(err, { ...errorContext, type: 'foreign_key_constraint', field });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      field,
      ...(config.nodeEnv === 'development' && { stack: err.stack })
    });
  }

  // Handle file upload errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    const message = 'File too large';
    const statusCode = 413;
    
    errorLogger(err, { ...errorContext, type: 'file_size_limit' });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      maxSize: err.limit
    });
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    const message = 'Too many files';
    const statusCode = 413;
    
    errorLogger(err, { ...errorContext, type: 'file_count_limit' });
    
    return res.status(statusCode).json({
      success: false,
      message,
      errorId,
      maxCount: err.limit
    });
  }

  // Default error handling
  const statusCode = error.statusCode || 500;
  const message = error.isOperational ? error.message : 'Internal Server Error';

  // Log operational errors differently
  if (error.isOperational) {
    errorLogger(error, { ...errorContext, type: 'operational' });
  } else {
    errorLogger(error, { ...errorContext, type: 'unexpected' });
    
    // For unexpected errors, send generic message in production
    if (config.nodeEnv === 'production') {
      return res.status(statusCode).json({
        success: false,
        message: 'Something went wrong',
        errorId
      });
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    errorId,
    ...(config.nodeEnv === 'development' && { 
      stack: err.stack,
      details: error 
    })
  });
};

export class AppError extends Error {
  constructor(message, statusCode = 500, isOperational = true, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    this.details = details;
    
    Error.captureStackTrace(this, this.constructor);
  }
}

export class ValidationError extends AppError {
  constructor(message, details = null) {
    super(message, 400, true, details);
    this.name = 'ValidationError';
  }
}

export class AuthenticationError extends AppError {
  constructor(message = 'Authentication failed') {
    super(message, 401, true);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends AppError {
  constructor(message = 'Access denied') {
    super(message, 403, true);
    this.name = 'AuthorizationError';
  }
}

export class NotFoundError extends AppError {
  constructor(message = 'Resource not found') {
    super(message, 404, true);
    this.name = 'NotFoundError';
  }
}

export class ConflictError extends AppError {
  constructor(message = 'Resource conflict') {
    super(message, 409, true);
    this.name = 'ConflictError';
  }
}

export class RateLimitError extends AppError {
  constructor(message = 'Too many requests') {
    super(message, 429, true);
    this.name = 'RateLimitError';
  }
}

// Async error wrapper for catching unhandled promise rejections
export const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};
