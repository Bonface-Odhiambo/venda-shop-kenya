// lib/rate-limit.ts
import { getRedisClient, withRedis } from './redis';
import { NextRequest, NextResponse } from 'next/server';

export interface RateLimitConfig {
  interval: number; // Time window in seconds
  limit: number; // Max requests in the interval
  identifier?: (req: NextRequest) => string; // Custom identifier function
}

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number; // Timestamp when the limit resets
}

/**
 * Rate limit a request
 */
export async function rateLimit(
  identifier: string,
  config: RateLimitConfig
): Promise<RateLimitResult> {
  const { interval, limit } = config;
  const key = `ratelimit:${identifier}`;

  return withRedis(
    async (redis) => {
      const now = Date.now();
      const windowStart = now - interval * 1000;

      // Use a sorted set to track requests in the time window
      const pipeline = redis.pipeline();
      
      // Remove old entries
      pipeline.zremrangebyscore(key, 0, windowStart);
      
      // Count current requests
      pipeline.zcard(key);
      
      // Add current request
      pipeline.zadd(key, { score: now, member: `${now}` });
      
      // Set expiry
      pipeline.expire(key, interval);

      const results = await pipeline.exec();
      const count = (results[1] as number) || 0;

      const success = count < limit;
      const remaining = Math.max(0, limit - count - 1);
      const reset = now + interval * 1000;

      return {
        success,
        limit,
        remaining,
        reset,
      };
    },
    // Fallback: allow request if Redis is down
    async () => ({
      success: true,
      limit,
      remaining: limit,
      reset: Date.now() + interval * 1000,
    })
  );
}

/**
 * Get IP address from request
 */
export function getIP(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for');
  const realIP = req.headers.get('x-real-ip');
  
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }

  return 'unknown';
}

/**
 * Get user identifier from request (IP or user ID)
 */
export function getIdentifier(req: NextRequest, userId?: string): string {
  if (userId) {
    return `user:${userId}`;
  }
  return `ip:${getIP(req)}`;
}

/**
 * Get identifier for authentication attempts (email + IP combination)
 * This prevents different users from the same IP from blocking each other
 */
export function getAuthIdentifier(req: NextRequest, email?: string): string {
  const ip = getIP(req);
  if (email) {
    // Use email + IP combination for more granular rate limiting
    return `auth:${email}:${ip}`;
  }
  // Fallback to IP only if no email provided
  return `auth:ip:${ip}`;
}

/**
 * Middleware wrapper for rate limiting
 */
export function withRateLimit(
  config: RateLimitConfig,
  handler: (req: NextRequest) => Promise<NextResponse>
) {
  return async (req: NextRequest): Promise<NextResponse> => {
    const identifier = config.identifier 
      ? config.identifier(req) 
      : getIdentifier(req);

    const result = await rateLimit(identifier, config);

    if (!result.success) {
      return NextResponse.json(
        {
          error: 'Too many requests',
          message: 'Rate limit exceeded. Please try again later.',
          retryAfter: Math.ceil((result.reset - Date.now()) / 1000),
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': result.limit.toString(),
            'X-RateLimit-Remaining': result.remaining.toString(),
            'X-RateLimit-Reset': result.reset.toString(),
            'Retry-After': Math.ceil((result.reset - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    const response = await handler(req);

    // Add rate limit headers to successful responses
    response.headers.set('X-RateLimit-Limit', result.limit.toString());
    response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
    response.headers.set('X-RateLimit-Reset', result.reset.toString());

    return response;
  };
}

/**
 * Predefined rate limit configurations
 */
export const RateLimits = {
  // Strict limits for authentication
  auth: {
    interval: 60, // 1 minute
    limit: 10, // Increased to allow multiple login attempts
  },

  // OTP sending
  otp: {
    interval: 60, // 1 minute
    limit: 5, // Increased to allow resend scenarios
  },

  // Search queries
  search: {
    interval: 60, // 1 minute
    limit: 60,
  },

  // Product browsing
  browse: {
    interval: 60, // 1 minute
    limit: 200, // Increased for users browsing multiple products quickly
  },

  // Checkout
  checkout: {
    interval: 60, // 1 minute
    limit: 50, // Increased for cart updates and coupon validation
  },

  // API general
  api: {
    interval: 60, // 1 minute
    limit: 200, // Increased for general API usage
  },

  // Seller registration
  sellerRegistration: {
    interval: 3600, // 1 hour
    limit: 3,
  },

  // Review submission
  review: {
    interval: 300, // 5 minutes
    limit: 10, // Increased for users writing multiple reviews
  },

  // Contact form
  contact: {
    interval: 3600, // 1 hour
    limit: 10,
  },
};

/**
 * Check if an identifier is blocked
 */
export async function isBlocked(identifier: string): Promise<boolean> {
  return withRedis(
    async (redis) => {
      const blocked = await redis.get(`blocked:${identifier}`);
      return blocked !== null;
    },
    async () => false
  );
}

/**
 * Block an identifier (e.g., for abuse)
 */
export async function blockIdentifier(
  identifier: string,
  duration: number = 3600
): Promise<void> {
  await withRedis(
    async (redis) => {
      await redis.setex(`blocked:${identifier}`, duration, '1');
    },
    async () => {
      // No-op fallback
    }
  );
}

/**
 * Unblock an identifier
 */
export async function unblockIdentifier(identifier: string): Promise<void> {
  await withRedis(
    async (redis) => {
      await redis.del(`blocked:${identifier}`);
    },
    async () => {
      // No-op fallback
    }
  );
}
