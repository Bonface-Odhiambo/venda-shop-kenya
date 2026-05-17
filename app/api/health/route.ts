import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getRedisClient } from '@/lib/redis';

export async function GET() {
  const startTime = Date.now();
  const checks: Record<string, { status: 'up' | 'down'; responseTime?: number; error?: string }> = {};

  // Check database
  try {
    const dbStart = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    checks.database = {
      status: 'up',
      responseTime: Date.now() - dbStart,
    };
  } catch (error) {
    checks.database = {
      status: 'down',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }

  // Check Redis
  try {
    const redisStart = Date.now();
    const redis = getRedisClient();
    await redis.ping();
    checks.redis = {
      status: 'up',
      responseTime: Date.now() - redisStart,
    };
  } catch (error) {
    checks.redis = {
      status: 'down',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }

  // Overall health status
  const isHealthy = Object.values(checks).every(check => check.status === 'up');
  const totalResponseTime = Date.now() - startTime;

  return NextResponse.json(
    {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      responseTime: totalResponseTime,
      services: checks,
      version: process.env.npm_package_version || '0.1.0',
      environment: process.env.NODE_ENV,
    },
    { status: isHealthy ? 200 : 503 }
  );
}
