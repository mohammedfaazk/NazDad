const redis = require('redis');
const logger = require('./logger');

class RedisService {
  constructor() {
    this.client = null;
    this.isConnected = false;
  }

  async connect() {
    try {
      this.client = redis.createClient({
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        db: process.env.REDIS_DB || 0,
        retry_strategy: (options) => {
          if (options.error && options.error.code === 'ECONNREFUSED') {
            logger.error('Redis server connection refused');
            return new Error('Redis server connection refused');
          }
          if (options.total_retry_time > 1000 * 60 * 60) {
            logger.error('Redis retry time exhausted');
            return new Error('Redis retry time exhausted');
          }
          if (options.attempt > 10) {
            logger.error('Redis connection attempts exceeded');
            return undefined;
          }
          return Math.min(options.attempt * 100, 3000);
        },
      });

      this.client.on('connect', () => {
        logger.info('Redis client connected');
        this.isConnected = true;
      });

      this.client.on('ready', () => {
        logger.info('Redis client ready');
      });

      this.client.on('error', (err) => {
        logger.error('Redis client error:', err);
        this.isConnected = false;
      });

      this.client.on('end', () => {
        logger.info('Redis client connection ended');
        this.isConnected = false;
      });

      await this.client.connect();
      return this.client;
    } catch (error) {
      logger.error('Failed to connect to Redis:', error);
      this.isConnected = false;
      throw error;
    }
  }

  async disconnect() {
    if (this.client && this.isConnected) {
      await this.client.quit();
      this.isConnected = false;
      logger.info('Redis client disconnected');
    }
  }

  async set(key, value, expireInSeconds = 3600) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping set operation');
      return false;
    }

    try {
      const serializedValue = JSON.stringify(value);
      await this.client.setEx(key, expireInSeconds, serializedValue);
      return true;
    } catch (error) {
      logger.error('Redis set error:', error);
      return false;
    }
  }

  async get(key) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping get operation');
      return null;
    }

    try {
      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('Redis get error:', error);
      return null;
    }
  }

  async del(key) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping delete operation');
      return false;
    }

    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      logger.error('Redis delete error:', error);
      return false;
    }
  }

  async exists(key) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping exists operation');
      return false;
    }

    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis exists error:', error);
      return false;
    }
  }

  async expire(key, seconds) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping expire operation');
      return false;
    }

    try {
      await this.client.expire(key, seconds);
      return true;
    } catch (error) {
      logger.error('Redis expire error:', error);
      return false;
    }
  }

  async flushdb() {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping flushdb operation');
      return false;
    }

    try {
      await this.client.flushDb();
      return true;
    } catch (error) {
      logger.error('Redis flushdb error:', error);
      return false;
    }
  }

  // Hash operations
  async hset(key, field, value) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping hset operation');
      return false;
    }

    try {
      const serializedValue = JSON.stringify(value);
      await this.client.hSet(key, field, serializedValue);
      return true;
    } catch (error) {
      logger.error('Redis hset error:', error);
      return false;
    }
  }

  async hget(key, field) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping hget operation');
      return null;
    }

    try {
      const value = await this.client.hGet(key, field);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('Redis hget error:', error);
      return null;
    }
  }

  async hgetall(key) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping hgetall operation');
      return {};
    }

    try {
      const hash = await this.client.hGetAll(key);
      const result = {};
      for (const [field, value] of Object.entries(hash)) {
        try {
          result[field] = JSON.parse(value);
        } catch {
          result[field] = value;
        }
      }
      return result;
    } catch (error) {
      logger.error('Redis hgetall error:', error);
      return {};
    }
  }

  async hdel(key, field) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping hdel operation');
      return false;
    }

    try {
      await this.client.hDel(key, field);
      return true;
    } catch (error) {
      logger.error('Redis hdel error:', error);
      return false;
    }
  }

  // List operations
  async lpush(key, value) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping lpush operation');
      return false;
    }

    try {
      const serializedValue = JSON.stringify(value);
      await this.client.lPush(key, serializedValue);
      return true;
    } catch (error) {
      logger.error('Redis lpush error:', error);
      return false;
    }
  }

  async lrange(key, start = 0, stop = -1) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping lrange operation');
      return [];
    }

    try {
      const values = await this.client.lRange(key, start, stop);
      return values.map(value => {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      });
    } catch (error) {
      logger.error('Redis lrange error:', error);
      return [];
    }
  }

  // Set operations for unique values
  async sadd(key, value) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping sadd operation');
      return false;
    }

    try {
      const serializedValue = JSON.stringify(value);
      await this.client.sAdd(key, serializedValue);
      return true;
    } catch (error) {
      logger.error('Redis sadd error:', error);
      return false;
    }
  }

  async smembers(key) {
    if (!this.isConnected) {
      logger.warn('Redis not connected, skipping smembers operation');
      return [];
    }

    try {
      const values = await this.client.sMembers(key);
      return values.map(value => {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      });
    } catch (error) {
      logger.error('Redis smembers error:', error);
      return [];
    }
  }

  // Cache helper methods
  async cacheSet(key, data, ttl = 3600) {
    return await this.set(`cache:${key}`, data, ttl);
  }

  async cacheGet(key) {
    return await this.get(`cache:${key}`);
  }

  async cacheDel(key) {
    return await this.del(`cache:${key}`);
  }

  // Session management
  async setSession(sessionId, data, ttl = 86400) {
    return await this.set(`session:${sessionId}`, data, ttl);
  }

  async getSession(sessionId) {
    return await this.get(`session:${sessionId}`);
  }

  async deleteSession(sessionId) {
    return await this.del(`session:${sessionId}`);
  }
}

// Create singleton instance
const redisService = new RedisService();

module.exports = redisService;