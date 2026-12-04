require('dotenv').config();
const { createClient } = require('redis');

console.log('--- Environment Check ---');
console.log('REDIS_URL found:', process.env.REDIS_URL ? 'YES' : 'NO');
if (process.env.REDIS_URL) console.log('URL starts with:', process.env.REDIS_URL.substring(0, 10));
console.log('-------------------------');

const redisClient = createClient({
    url: process.env.REDIS_URL,
    socket: {
        connectTimeout: 10000,
        reconnectStrategy: (retries) => {
            if (retries > 5) return new Error('Redis Connection Failed permanently');
            return Math.min(retries * 500, 5000);
        }
    }
});

redisClient.on('connect', () => {
    console.log('✅ Redis connected successfully');
});

redisClient.on('error', (err) => {
    console.error('❌ Redis Client Error:', err); // Log full error object
});

const connectRedis = async () => {
    try {
        if (!redisClient.isOpen) {
            await redisClient.connect();
        }
    } catch (err) {
        // Fallback: server keeps running even if Redis fails
        // console.error('Failed to connect to Redis', err);
    }
};

module.exports = { redisClient, connectRedis };
