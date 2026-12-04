const { redisClient } = require('../config/redis');

class CacheService {
    /**
     * Get data from cache
     */
    static async get(key) {
        try {
            if (!redisClient.isOpen) return null;
            const data = await redisClient.get(key);
            return data ? JSON.parse(data) : null;
        } catch (err) {
            return null;
        }
    }

    /**
     * Set data in cache with TTL
     */
    static async set(key, value, ttlSeconds = 300) {
        try {
            if (!redisClient.isOpen) return;
            await redisClient.set(key, JSON.stringify(value), {
                EX: ttlSeconds
            });
        } catch (err) {
            // Ignore set errors to prevent API crashes
        }
    }

    /**
     * Delete cache by key
     */
    static async del(key) {
        try {
            if (!redisClient.isOpen) return;
            await redisClient.del(key);
        } catch (err) {
            // Ignore
        }
    }

    /**
     * Flush cache by pattern (e.g. products:*)
     */
    static async flushByPattern(pattern) {
        try {
            if (!redisClient.isOpen) return;
            const keys = await redisClient.keys(pattern);
            if (keys.length > 0) {
                await redisClient.del(keys);
            }
        } catch (err) {
            // Ignore
        }
    }
}

module.exports = CacheService;
