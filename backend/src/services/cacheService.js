import Redis from 'redis';
import { logger } from '../config/logger.js';
import config from '../config/index.js';

class CacheService {
  constructor() {
    this.client = null;
    this.isConnected = false;
    this.defaultTTL = 3600; // 1 hour
    this.initializeRedis();
  }

  async initializeRedis() {
    try {
      const redisConfig = {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        db: process.env.REDIS_DB || 0,
        retryDelayOnFailover: 100,
        maxRetriesPerRequest: 3,
      };

      this.client = Redis.createClient(redisConfig);

      this.client.on('connect', () => {
        this.isConnected = true;
        logger.info('Redis connected successfully');
      });

      this.client.on('error', (err) => {
        this.isConnected = false;
        logger.error('Redis connection error:', err);
      });

      this.client.on('end', () => {
        this.isConnected = false;
        logger.warn('Redis connection ended');
      });

      await this.client.connect();
    } catch (error) {
      logger.error('Failed to initialize Redis:', error);
      this.isConnected = false;
    }
  }

  async isConnectedToRedis() {
    return this.isConnected && this.client && this.client.isOpen;
  }

  async set(key, value, ttl = this.defaultTTL) {
    try {
      if (!(await this.isConnectedToRedis())) {
        logger.warn('Redis not connected, skipping cache set');
        return false;
      }

      const serializedValue = JSON.stringify(value);
      await this.client.setEx(key, ttl, serializedValue);
      
      logger.debug('Cache set', { key, ttl });
      return true;
    } catch (error) {
      logger.error('Failed to set cache:', { key, error: error.message });
      return false;
    }
  }

  async get(key) {
    try {
      if (!(await this.isConnectedToRedis())) {
        logger.warn('Redis not connected, skipping cache get');
        return null;
      }

      const value = await this.client.get(key);
      
      if (value === null) {
        logger.debug('Cache miss', { key });
        return null;
      }

      const parsedValue = JSON.parse(value);
      logger.debug('Cache hit', { key });
      return parsedValue;
    } catch (error) {
      logger.error('Failed to get cache:', { key, error: error.message });
      return null;
    }
  }

  async del(key) {
    try {
      if (!(await this.isConnectedToRedis())) {
        logger.warn('Redis not connected, skipping cache delete');
        return false;
      }

      const result = await this.client.del(key);
      logger.debug('Cache deleted', { key, deleted: result > 0 });
      return result > 0;
    } catch (error) {
      logger.error('Failed to delete cache:', { key, error: error.message });
      return false;
    }
  }

  async exists(key) {
    try {
      if (!(await this.isConnectedToRedis())) {
        return false;
      }

      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Failed to check cache existence:', { key, error: error.message });
      return false;
    }
  }

  async setWithPattern(pattern, data, ttl = this.defaultTTL) {
    try {
      if (!(await this.isConnectedToRedis())) {
        return false;
      }

      const operations = [];
      for (const [key, value] of Object.entries(data)) {
        const fullKey = `${pattern}:${key}`;
        operations.push(['setEx', fullKey, ttl, JSON.stringify(value)]);
      }

      await this.client.multi(operations).exec();
      logger.debug('Cache set with pattern', { pattern, count: Object.keys(data).length });
      return true;
    } catch (error) {
      logger.error('Failed to set cache with pattern:', { pattern, error: error.message });
      return false;
    }
  }

  async getWithPattern(pattern) {
    try {
      if (!(await this.isConnectedToRedis())) {
        return {};
      }

      const keys = await this.client.keys(`${pattern}:*`);
      if (keys.length === 0) {
        return {};
      }

      const operations = keys.map(key => ['get', key]);
      const values = await this.client.multi(operations).exec();
      
      const result = {};
      keys.forEach((key, index) => {
        const keyPart = key.replace(`${pattern}:`, '');
        try {
          result[keyPart] = JSON.parse(values[index]);
        } catch (parseError) {
          logger.error('Failed to parse cached value:', { key, error: parseError.message });
        }
      });

      logger.debug('Cache get with pattern', { pattern, count: Object.keys(result).length });
      return result;
    } catch (error) {
      logger.error('Failed to get cache with pattern:', { pattern, error: error.message });
      return {};
    }
  }

  async deleteWithPattern(pattern) {
    try {
      if (!(await this.isConnectedToRedis())) {
        return false;
      }

      const keys = await this.client.keys(`${pattern}:*`);
      if (keys.length === 0) {
        return true;
      }

      await this.client.del(keys);
      logger.debug('Cache deleted with pattern', { pattern, count: keys.length });
      return true;
    } catch (error) {
      logger.error('Failed to delete cache with pattern:', { pattern, error: error.message });
      return false;
    }
  }

  async increment(key, amount = 1, ttl = this.defaultTTL) {
    try {
      if (!(await this.isConnectedToRedis())) {
        return null;
      }

      const result = await this.client.incrBy(key, amount);
      if (ttl > 0) {
        await this.client.expire(key, ttl);
      }
      
      logger.debug('Cache incremented', { key, amount, result });
      return result;
    } catch (error) {
      logger.error('Failed to increment cache:', { key, error: error.message });
      return null;
    }
  }

  async expire(key, ttl) {
    try {
      if (!(await this.isConnectedToRedis())) {
        return false;
      }

      const result = await this.client.expire(key, ttl);
      logger.debug('Cache expiry set', { key, ttl, result });
      return result;
    } catch (error) {
      logger.error('Failed to set cache expiry:', { key, error: error.message });
      return false;
    }
  }

  async getTTL(key) {
    try {
      if (!(await this.isConnectedToRedis())) {
        return -1;
      }

      const ttl = await this.client.ttl(key);
      return ttl;
    } catch (error) {
      logger.error('Failed to get cache TTL:', { key, error: error.message });
      return -1;
    }
  }

  // Cache middleware factory
  cache(ttl = this.defaultTTL, keyGenerator = null) {
    return async (req, res, next) => {
      if (!(await this.isConnectedToRedis())) {
        return next();
      }

      const cacheKey = keyGenerator ? keyGenerator(req) : this.generateKeyFromRequest(req);
      
      try {
        const cachedResponse = await this.get(cacheKey);
        
        if (cachedResponse) {
          logger.debug('Serving from cache', { key: cacheKey, url: req.url });
          return res.json(cachedResponse);
        }

        // Override res.json to cache the response
        const originalJson = res.json;
        res.json = function(data) {
          // Only cache successful responses
          if (data && data.success !== false) {
            this.cache.set(cacheKey, data, ttl).catch(err => {
              logger.error('Failed to cache response:', err);
            });
          }
          return originalJson.call(this, data);
        }.bind({ cache: this, logger });

        next();
      } catch (error) {
        logger.error('Cache middleware error:', error);
        next();
      }
    };
  }

  generateKeyFromRequest(req) {
    const keyParts = [
      req.method,
      req.originalUrl || req.url,
      req.user?.id || 'anonymous',
      JSON.stringify(req.query || {})
    ];
    
    return `req:${Buffer.from(keyParts.join(':')).toString('base64')}`;
  }

  // Specific cache methods for different data types
  async cacheUser(userId, userData, ttl = 3600) {
    return this.set(`user:${userId}`, userData, ttl);
  }

  async getCachedUser(userId) {
    return this.get(`user:${userId}`);
  }

  async invalidateUser(userId) {
    return this.del(`user:${userId}`);
  }

  async cacheIssue(issueId, issueData, ttl = 1800) {
    return this.set(`issue:${issueId}`, issueData, ttl);
  }

  async getCachedIssue(issueId) {
    return this.get(`issue:${issueId}`);
  }

  async invalidateIssue(issueId) {
    return this.del(`issue:${issueId}`);
  }

  async cacheLocation(locationId, locationData, ttl = 7200) {
    return this.set(`location:${locationId}`, locationData, ttl);
  }

  async getCachedLocation(locationId) {
    return this.get(`location:${locationId}`);
  }

  async invalidateLocation(locationId) {
    return this.del(`location:${locationId}`);
  }

  async cacheUserIssues(userId, issues, ttl = 900) {
    return this.set(`user_issues:${userId}`, issues, ttl);
  }

  async getCachedUserIssues(userId) {
    return this.get(`user_issues:${userId}`);
  }

  async invalidateUserIssues(userId) {
    return this.del(`user_issues:${userId}`);
  }

  async cacheStats(stats, ttl = 300) {
    return this.set('system:stats', stats, ttl);
  }

  async getCachedStats() {
    return this.get('system:stats');
  }

  async invalidateStats() {
    return this.del('system:stats');
  }

  // Rate limiting with Redis
  async rateLimit(identifier, limit, windowMs) {
    try {
      if (!(await this.isConnectedToRedis())) {
        return { allowed: true, remaining: limit - 1 };
      }

      const key = `rate_limit:${identifier}`;
      const current = await this.increment(key, 1, Math.ceil(windowMs / 1000));
      
      if (current === 1) {
        await this.expire(key, Math.ceil(windowMs / 1000));
      }

      const remaining = Math.max(0, limit - current);
      const allowed = current <= limit;

      return { allowed, remaining, current };
    } catch (error) {
      logger.error('Rate limiting error:', error);
      return { allowed: true, remaining: limit - 1 };
    }
  }

  // Session management
  async setSession(sessionId, sessionData, ttl = 86400) {
    return this.set(`session:${sessionId}`, sessionData, ttl);
  }

  async getSession(sessionId) {
    return this.get(`session:${sessionId}`);
  }

  async deleteSession(sessionId) {
    return this.del(`session:${sessionId}`);
  }

  // Health check
  async healthCheck() {
    try {
      if (!(await this.isConnectedToRedis())) {
        return { status: 'unhealthy', message: 'Redis not connected' };
      }

      const testKey = 'health_check';
      await this.set(testKey, 'test', 10);
      const value = await this.get(testKey);
      await this.del(testKey);

      if (value === 'test') {
        return { status: 'healthy', message: 'Redis working properly' };
      } else {
        return { status: 'unhealthy', message: 'Redis read/write test failed' };
      }
    } catch (error) {
      return { status: 'unhealthy', message: error.message };
    }
  }

  async disconnect() {
    try {
      if (this.client && this.isConnected) {
        await this.client.quit();
        this.isConnected = false;
        logger.info('Redis disconnected');
      }
    } catch (error) {
      logger.error('Error disconnecting Redis:', error);
    }
  }
}

// Create singleton instance
export const cacheService = new CacheService();
export default cacheService;
