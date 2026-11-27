"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRedisClient = void 0;
const redis_1 = require("redis");
let redisClient;
let connectionPromise;
const getRedisClient = async () => {
    const redisUrl = process.env.REDIS_URL;
    if (!redisUrl) {
        throw new Error('REDIS_URL is not configured');
    }
    if (!redisClient) {
        redisClient = (0, redis_1.createClient)({ url: redisUrl });
        redisClient.on('error', (error) => {
            console.error('Redis client error:', error.message);
        });
    }
    if (!redisClient.isOpen) {
        connectionPromise ?? (connectionPromise = redisClient.connect()
            .then(() => undefined)
            .finally(() => {
            connectionPromise = undefined;
        }));
        await connectionPromise;
    }
    return redisClient;
};
exports.getRedisClient = getRedisClient;
