const CacheService = require('../services/cache.service');
const { generateCacheKey } = require('../utils/cacheKeys');
const { redisClient } = require('../config/redis');

/**
 * Middleware to cache GET requests
 * @param {number} ttl - Time to live in seconds
 */
const cacheMiddleware = (ttl = 300) => {
    return async (req, res, next) => {
        // Only cache GET requests
        if (req.method !== 'GET') {
            return next();
        }

        const key = generateCacheKey(req);
        
        try {
            // Safety Check: Always show Redis Status in headers
            if (!redisClient.isOpen) {
                res.setHeader('X-Cache', 'BYPASS (Redis Offline)');
                return next();
            }

            const cachedData = await CacheService.get(key);
            
            if (cachedData) {
                res.setHeader('X-Cache', 'HIT');
                return res.json(cachedData);
            }

            res.setHeader('X-Cache', 'MISS');

            // Override res.json to store the response in Redis before sending
            const originalJson = res.json;
            res.json = function (body) {
                // Only cache successful responses
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    CacheService.set(key, body, ttl);
                }
                return originalJson.call(this, body);
            };

            next();
        } catch (err) {
            next(); // Proceed to DB if cache fails
        }
    };
};

/**
 * Clean Related Cache on Mutations
 * @param {string|string[]} patterns - Pattern or patterns to invalidate
 */
const invalidateCache = (patterns) => {
    return async (req, res, next) => {
        const originalJson = res.json;
        
        res.json = function (body) {
            // Only invalidate on success
            if (res.statusCode >= 200 && res.statusCode < 300) {
                const arr = Array.isArray(patterns) ? patterns : [patterns];
                arr.forEach(pattern => {
                    CacheService.flushByPattern(pattern);
                });
            }
            return originalJson.call(this, body);
        };
        
        next();
    };
};

module.exports = { cacheMiddleware, invalidateCache };
