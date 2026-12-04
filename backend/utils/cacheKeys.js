/**
 * Generates unique cache keys based on path, query params, and optional user context
 */
const generateCacheKey = (req) => {
    const path = req.originalUrl || req.url;
    
    // In case of authenticated routes, prefix with user ID
    const userPrefix = req.user && req.user.id ? `user:${req.user.id}:` : '';
    
    return `${userPrefix}${path}`;
};

module.exports = { generateCacheKey };
