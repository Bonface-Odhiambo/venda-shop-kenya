import { NextResponse } from "next/server";
import { getRedisClient, isRedisAvailable } from "@/lib/redis";

export async function GET() {
  try {
    if (!isRedisAvailable()) {
      return NextResponse.json({
        status: 'disconnected',
        error: 'Redis not configured',
        timestamp: new Date().toISOString(),
      });
    }

    const redis = getRedisClient();
    const startTime = Date.now();
    
    // Test connection with ping
    const pingResult = await redis.ping();
    const pingTime = Date.now() - startTime;

    // Get database size (number of keys)
    const dbSize = await redis.dbsize();

    // Test cache operations
    const testKey = 'health:check';
    await redis.set(testKey, 'ok', { ex: 10 });
    const testValue = await redis.get(testKey);

    return NextResponse.json({
      status: 'connected',
      ping: `${pingTime}ms`,
      pingResponse: pingResult,
      keys: dbSize,
      cacheTest: testValue === 'ok' ? 'passed' : 'failed',
      provider: 'Upstash Redis',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Redis stats error:', error);
    return NextResponse.json(
      {
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString(),
      },
      { status: 500 }
    );
  }
}
