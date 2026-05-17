// lib/monitoring.ts
// Monitoring and observability — Sentry for error tracking, structured logging for everything else.

import * as Sentry from '@sentry/nextjs';

export interface MetricData {
  name: string;
  value: number;
  tags?: Record<string, string>;
  timestamp?: number;
}

export interface LogData {
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  context?: Record<string, unknown>;
  requestId?: string;
  userId?: string;
  timestamp?: number;
}

/**
 * Generate unique request ID
 */
export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Structured logger — outputs JSON in production, readable format in dev.
 */
export class Logger {
  private context: Record<string, unknown>;

  constructor(context: Record<string, unknown> = {}) {
    this.context = context;
  }

  private log(level: LogData['level'], message: string, data?: Record<string, unknown>): void {
    const logData: LogData = {
      level,
      message,
      context: { ...this.context, ...data },
      timestamp: Date.now(),
    };

    const logString = JSON.stringify(logData);

    switch (level) {
      case 'error':
        console.error(logString);
        break;
      case 'warn':
        console.warn(logString);
        break;
      case 'debug':
        if (process.env.NODE_ENV === 'development') {
          console.debug(logString);
        }
        break;
      default:
        console.log(logString);
    }
  }

  info(message: string, data?: Record<string, unknown>): void {
    this.log('info', message, data);
  }

  warn(message: string, data?: Record<string, unknown>): void {
    this.log('warn', message, data);
  }

  error(message: string, error?: Error | unknown, data?: Record<string, unknown>): void {
    this.log('error', message, {
      ...data,
      error: error instanceof Error
        ? { message: error.message, stack: error.stack, name: error.name }
        : error,
    });
  }

  debug(message: string, data?: Record<string, unknown>): void {
    this.log('debug', message, data);
  }

  child(context: Record<string, unknown>): Logger {
    return new Logger({ ...this.context, ...context });
  }
}

/**
 * Metrics collection — logs in dev, sends to Sentry as spans in production.
 */
export class Metrics {
  static record(metric: MetricData): void {
    if (process.env.NODE_ENV === 'development') {
      console.log('[METRIC]', JSON.stringify(metric));
    }
    // Sentry custom metrics (available in Sentry SDK v8+)
    Sentry.metrics?.set(metric.name, metric.value, { tags: metric.tags });
  }

  static recordLatency(endpoint: string, duration: number, tags?: Record<string, string>): void {
    this.record({
      name: 'http.request.duration',
      value: duration,
      tags: { endpoint, ...tags },
    });
  }

  static recordError(endpoint: string, errorType: string, tags?: Record<string, string>): void {
    this.record({
      name: 'http.request.error',
      value: 1,
      tags: { endpoint, error_type: errorType, ...tags },
    });
  }

  static recordDBQuery(operation: string, duration: number, tags?: Record<string, string>): void {
    this.record({
      name: 'db.query.duration',
      value: duration,
      tags: { operation, ...tags },
    });
  }

  static recordCache(hit: boolean, key: string): void {
    this.record({
      name: 'cache.access',
      value: 1,
      tags: { result: hit ? 'hit' : 'miss', key },
    });
  }

  static recordQueueJob(jobType: string, status: 'success' | 'failure', duration: number): void {
    this.record({
      name: 'queue.job.duration',
      value: duration,
      tags: { job_type: jobType, status },
    });
  }

  static recordBusinessMetric(name: string, value: number, tags?: Record<string, string>): void {
    this.record({ name: `business.${name}`, value, tags });
  }
}

/**
 * Performance monitoring wrapper — creates a Sentry span around any async function.
 */
export async function measurePerformance<T>(
  name: string,
  fn: () => Promise<T>,
  tags?: Record<string, string>
): Promise<T> {
  return Sentry.startSpan({ name, attributes: tags }, async () => {
    const start = Date.now();
    try {
      const result = await fn();
      Metrics.record({ name: `performance.${name}`, value: Date.now() - start, tags });
      return result;
    } catch (error) {
      Metrics.record({
        name: `performance.${name}`,
        value: Date.now() - start,
        tags: { ...tags, status: 'error' },
      });
      throw error;
    }
  });
}

/**
 * Error tracking — fully wired to Sentry.
 */
export class ErrorTracker {
  static captureException(error: Error, context?: Record<string, unknown>): void {
    Sentry.withScope((scope) => {
      if (context) {
        scope.setContext('extra', context);
      }
      Sentry.captureException(error);
    });

    // Also log locally so server logs capture it
    console.error('[ErrorTracker]', {
      error: { message: error.message, name: error.name, stack: error.stack },
      context,
    });
  }

  static captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info'): void {
    Sentry.captureMessage(message, level);
    console.log('[ErrorTracker]', { message, level });
  }

  static setUser(user: { id: string; email?: string; username?: string }): void {
    Sentry.setUser(user);
  }

  static setContext(name: string, context: Record<string, unknown>): void {
    Sentry.setContext(name, context);
  }
}

/**
 * Health check utilities
 */
export interface HealthCheck {
  name: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  latency?: number;
  error?: string;
}

export async function checkHealth(): Promise<{
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: HealthCheck[];
}> {
  const checks: HealthCheck[] = [];

  // Check database
  try {
    const start = Date.now();
    const { prisma } = await import('./prisma');
    await prisma.$queryRaw`SELECT 1`;
    checks.push({ name: 'database', status: 'healthy', latency: Date.now() - start });
  } catch (error) {
    checks.push({
      name: 'database',
      status: 'unhealthy',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }

  // Check Redis
  try {
    const start = Date.now();
    const { getRedisClient } = await import('./redis');
    const redis = getRedisClient();
    await redis.ping();
    checks.push({ name: 'redis', status: 'healthy', latency: Date.now() - start });
  } catch (error) {
    checks.push({
      name: 'redis',
      status: 'degraded',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }

  const hasUnhealthy = checks.some(c => c.status === 'unhealthy');
  const hasDegraded = checks.some(c => c.status === 'degraded');

  return {
    status: hasUnhealthy ? 'unhealthy' : hasDegraded ? 'degraded' : 'healthy',
    checks,
  };
}

export function createLogger(context?: Record<string, unknown>): Logger {
  return new Logger(context);
}

export const logger = new Logger();
