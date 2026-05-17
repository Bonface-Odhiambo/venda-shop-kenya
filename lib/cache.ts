// lib/cache.ts
import { getRedisClient, withRedis } from './redis';

export interface CacheOptions {
  ttl?: number; // Time to live in seconds
  tags?: string[]; // For cache invalidation
}

/**
 * Get cached data or fetch and cache if not found
 */
export async function getCached<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  const { ttl = 300 } = options; // Default 5 minutes

  return withRedis(
    async (redis) => {
      // Try to get from cache
      const cached = await redis.get(key);
      
      if (cached !== null) {
        try {
          return JSON.parse(cached as string) as T;
        } catch {
          // If parse fails, return as is
          return cached as T;
        }
      }

      // Cache miss - fetch data
      const data = await fetcher();

      // Store in cache
      if (data !== null && data !== undefined) {
        await redis.setex(key, ttl, JSON.stringify(data));
      }

      return data;
    },
    // Fallback: just fetch without caching
    fetcher
  );
}

/**
 * Get cache value
 */
export async function getCache<T = any>(key: string): Promise<T | null> {
  return withRedis(
    async (redis) => {
      const cached = await redis.get(key);
      if (cached === null) return null;
      try {
        return JSON.parse(cached as string) as T;
      } catch {
        return cached as T;
      }
    },
    async () => null
  );
}

/**
 * Set cache value
 */
export async function setCache(
  key: string,
  value: any,
  ttl: number = 300
): Promise<void> {
  await withRedis(
    async (redis) => {
      await redis.setex(key, ttl, JSON.stringify(value));
    },
    async () => {
      // No-op fallback
    }
  );
}

/**
 * Invalidate cache by key or pattern
 */
export async function invalidateCache(keyOrPattern: string): Promise<void> {
  await withRedis(
    async (redis) => {
      await redis.del(keyOrPattern);
    },
    async () => {
      // No-op fallback
    }
  );
}

/**
 * Invalidate multiple cache keys
 */
export async function invalidateCacheKeys(keys: string[]): Promise<void> {
  if (keys.length === 0) return;

  await withRedis(
    async (redis) => {
      const pipeline = redis.pipeline();
      keys.forEach(key => pipeline.del(key));
      await pipeline.exec();
    },
    async () => {
      // No-op fallback
    }
  );
}

/**
 * Cache key generators for consistency
 */
export const CacheKeys = {
  // Categories
  categories: () => 'cache:categories:all',
  category: (id: string) => `cache:category:${id}`,

  // Products
  products: (page: number, limit: number, filters?: string) => 
    `cache:products:${page}:${limit}:${filters || 'all'}`,
  product: (id: string) => `cache:product:${id}`,
  productsByCategory: (categoryId: string, page: number) => 
    `cache:products:category:${categoryId}:${page}`,
  productSearch: (
    query: string,
    category: string,
    minPrice: string,
    maxPrice: string,
    inStock: string,
    sort: string,
    page: number
  ) => `cache:products:search:${query}:cat:${category}:min:${minPrice}:max:${maxPrice}:stock:${inStock}:sort:${sort}:page:${page}`,

  // Settings
  settings: () => 'cache:settings',
  shippingRates: () => 'cache:shipping:rates',

  // User-specific
  userOrders: (userId: string, page: number) => 
    `cache:user:${userId}:orders:${page}`,
  userCart: (userId: string) => `cache:user:${userId}:cart`,

  // Search
  searchResults: (query: string, page: number) => 
    `cache:search:${query}:${page}`,

  // Stats (for admin)
  dashboardStats: () => 'cache:admin:dashboard:stats',
  salesStats: (period: string) => `cache:admin:sales:${period}`,
};

/**
 * Cache TTLs (in seconds)
 */
export const CacheTTL = {
  SHORT: 60,           // 1 minute
  MEDIUM: 300,         // 5 minutes
  LONG: 3600,          // 1 hour
  DAY: 86400,          // 24 hours
  WEEK: 604800,        // 7 days
};

/**
 * Batch get multiple cached items
 */
export async function getCachedBatch<T>(
  keys: string[]
): Promise<(T | null)[]> {
  if (keys.length === 0) return [];

  return withRedis(
    async (redis) => {
      const values = await redis.mget(...keys);
      return values.map(v => {
        if (v === null) return null;
        try {
          return JSON.parse(v as string) as T;
        } catch {
          return v as T;
        }
      });
    },
    async () => keys.map(() => null)
  );
}

/**
 * Warm up cache with data
 */
export async function warmCache(
  entries: Array<{ key: string; value: any; ttl?: number }>
): Promise<void> {
  if (entries.length === 0) return;

  await withRedis(
    async (redis) => {
      const pipeline = redis.pipeline();
      entries.forEach(({ key, value, ttl = CacheTTL.MEDIUM }) => {
        pipeline.setex(key, ttl, JSON.stringify(value));
      });
      await pipeline.exec();
    },
    async () => {
      // No-op fallback
    }
  );
}
