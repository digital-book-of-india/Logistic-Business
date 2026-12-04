const jwt = require('jsonwebtoken');
const { redisClient } = require('../config/redis');

/**
 * Custom Redis-based Rate Limiter
 * @param {number} limit - Max requests in window
 * @param {number} windowInSeconds - Time window in seconds
 * @param {object} options - Additional options like useUserIdForAuth
 */
const rateLimiter = (limit, windowInSeconds, options = {}) => {
    return async (req, res, next) => {
        // Skip rate limiting if Redis is not available
        try {
            if (req.method === 'OPTIONS') {
                return next();
            }
            if (!redisClient || !redisClient.isOpen) {
                return next();
            }

            let identifier = null;

            // Use user ID for authenticated requests if specified
            if (options.useUserIdForAuth) {
                const token = req.headers.authorization?.split(' ')[1] || req.cookies?.token;
                if (token) {
                    try {
                        const decoded = jwt.verify(token, process.env.JWT_SECRET);
                        identifier = `user:${decoded.id}`;
                    } catch (err) {
                        // Fall back to IP if token verification fails
                        identifier = null;
                    }
                }
            }

            // Fall back to IP-based limiting if no user ID
            if (!identifier) {
                const ip = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress;
                identifier = `ip:${ip}`;
            }

            // Key based on identifier and original URL to ensure per-route limiting
            const key = `ratelimit:${req.originalUrl || req.url}:${identifier}`;

            const requests = await redisClient.incr(key);

            if (requests === 1) {
                await redisClient.expire(key, windowInSeconds);
            }

            if (requests > limit) {
                let waitMessage = `Too many requests. Please try again after ${windowInSeconds} seconds.`;
                if (windowInSeconds >= 3600) {
                    const hours = Math.round(windowInSeconds / 3600);
                    waitMessage = `Maximum limit reached (${limit} attempts). Please try again after ${hours} hours.`;
                }
                return res.status(429).json({
                    success: false,
                    message: waitMessage
                });
            }

            next();
        } catch (err) {
            // console.error('Rate Limiter Error:', err);
            next(); // Allow request if rate limiter logic fails
        }
    };
};

module.exports = rateLimiter;
