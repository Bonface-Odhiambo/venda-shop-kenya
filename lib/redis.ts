// lib/redis.ts
import { Redis } from '@upstash/redis';

// Singleton Redis client
let redis: Redis | null = null;

export function getRedisClient(): Redis {
  if (!redis) {
    if (!process.env.REDIS_URL || !process.env.REDIS_TOKEN) {
      console.warn('Redis not configured. Caching and rate limiting will be disabled.');
      // Return a mock client for development
      return {
        get: async () => null,
        set: async () => 'OK',
        setex: async () => 'OK',
        del: async () => 1,
        incr: async () => 1,
        expire: async () => 1,
        ttl: async () => -1,
        exists: async () => 0,
        mget: async () => [],
        mset: async () => 'OK',
        pipeline: () => ({
          exec: async () => [],
        }),
      } as any;
    }

    redis = new Redis({
      url: process.env.REDIS_URL,
      token: process.env.REDIS_TOKEN,
    });
  }

  return redis;
}

// Helper to check if Redis is available
export function isRedisAvailable(): boolean {
  return !!(process.env.REDIS_URL && process.env.REDIS_TOKEN);
}

// Graceful fallback wrapper
export async function withRedis<T>(
  operation: (redis: Redis) => Promise<T>,
  fallback: () => Promise<T>
): Promise<T> {
  if (!isRedisAvailable()) {
    return fallback();
  }

  try {
    const client = getRedisClient();
    return await operation(client);
  } catch (error) {
    console.error('Redis operation failed, using fallback:', error);
    return fallback();
  }
}

export { redis };
