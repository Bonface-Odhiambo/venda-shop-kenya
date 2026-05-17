// lib/idempotency.ts
import { getRedisClient, withRedis } from './redis';
import { NextRequest } from 'next/server';

export interface IdempotencyResult<T = any> {
  isNew: boolean;
  data?: T;
}

/**
 * Check and store idempotency key
 * Returns true if this is a new request, false if it's a duplicate
 */
export async function checkIdempotency(
  key: string,
  ttl: number = 86400 // 24 hours default
): Promise<boolean> {
  return withRedis(
    async (redis) => {
      const exists = await redis.exists(`idempotency:${key}`);
      
      if (exists) {
        return false; // Duplicate request
      }

      // Mark as processing
      await redis.setex(`idempotency:${key}`, ttl, JSON.stringify({
        status: 'processing',
        timestamp: Date.now(),
      }));

      return true; // New request
    },
    async () => true // Fallback: allow request if Redis is down
  );
}

/**
 * Store idempotency result
 */
export async function storeIdempotencyResult<T>(
  key: string,
  data: T,
  ttl: number = 86400
): Promise<void> {
  await withRedis(
    async (redis) => {
      await redis.setex(`idempotency:${key}`, ttl, JSON.stringify({
        status: 'completed',
        data,
        timestamp: Date.now(),
      }));
    },
    async () => {
      // No-op fallback
    }
  );
}

/**
 * Get idempotency result if it exists
 */
export async function getIdempotencyResult<T>(
  key: string
): Promise<IdempotencyResult<T>> {
  return withRedis<IdempotencyResult<T>>(
    async (redis) => {
      const result = await redis.get(`idempotency:${key}`);
      
      if (!result) {
        return { isNew: true };
      }

      const parsed = JSON.parse(result as string);
      
      if (parsed.status === 'processing') {
        // Request is still being processed
        return { isNew: false };
      }

      return {
        isNew: false,
        data: parsed.data,
      };
    },
    async () => ({ isNew: true })
  );
}

/**
 * Generate idempotency key from request
 */
export function generateIdempotencyKey(
  req: NextRequest,
  additionalData?: Record<string, any>
): string {
  const url = req.url;
  const method = req.method;
  
  // Use custom idempotency key from header if provided
  const customKey = req.headers.get('idempotency-key');
  if (customKey) {
    return customKey;
  }

  // Generate key from request data
  const data = additionalData ? JSON.stringify(additionalData) : '';
  const timestamp = Math.floor(Date.now() / 1000); // Round to second
  
  return `${method}:${url}:${data}:${timestamp}`;
}

/**
 * Middleware wrapper for idempotent endpoints
 */
export async function withIdempotency<T>(
  handler: () => Promise<T>,
  options: {
    key: string;
    ttl?: number;
  }
): Promise<T> {
  const { key, ttl = 86400 } = options;

  // Check if this request was already processed
  const existing = await getIdempotencyResult<T>(key);
  
  if (!existing.isNew && existing.data) {
    // Return cached result
    return existing.data;
  }

  if (!existing.isNew && !existing.data) {
    // Request is being processed, wait a bit and retry
    await new Promise(resolve => setTimeout(resolve, 100));
    return withIdempotency(handler, options);
  }

  // New request, process it
  const isNew = await checkIdempotency(key, ttl);
  
  if (!isNew) {
    // Race condition: another request started processing
    await new Promise(resolve => setTimeout(resolve, 100));
    return withIdempotency(handler, options);
  }

  try {
    const result = await handler();
    await storeIdempotencyResult(key, result, ttl);
    return result;
  } catch (error) {
    // Remove idempotency key on error so request can be retried
    await withRedis(
      async (redis) => {
        await redis.del(`idempotency:${key}`);
      },
      async () => {}
    );
    throw error;
  }
}

/**
 * Create idempotency key for order creation
 */
export function createOrderIdempotencyKey(
  userId: string,
  items: any[],
  timestamp?: number
): string {
  const itemsHash = JSON.stringify(items.map(i => ({ id: i.productId, qty: i.quantity })));
  const ts = timestamp || Date.now();
  return `order:${userId}:${itemsHash}:${Math.floor(ts / 60000)}`; // 1-minute window
}

/**
 * Create idempotency key for payment
 */
export function createPaymentIdempotencyKey(
  orderId: string,
  amount: number,
  method: string
): string {
  return `payment:${orderId}:${amount}:${method}`;
}

/**
 * Create idempotency key for webhook
 */
export function createWebhookIdempotencyKey(
  provider: string,
  eventId: string
): string {
  return `webhook:${provider}:${eventId}`;
}
