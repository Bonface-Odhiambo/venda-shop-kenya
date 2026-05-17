# Production-Ready Architecture - Implementation Guide

## Quick Start

This guide will help you implement production-ready architecture to ensure your e-commerce app never goes down under high traffic.

---

## Phase 1: Install Dependencies (15 minutes)

### 1. Install Redis Client

```bash
pnpm add @upstash/redis
```

**Why Upstash Redis?**
- Serverless-friendly (no connection pooling needed)
- Built-in REST API (works in edge functions)
- Free tier available
- Global replication

**Setup**:
1. Create account at https://upstash.com
2. Create Redis database
3. Copy `REDIS_URL` and `REDIS_TOKEN`
4. Add to `.env`:

```env
REDIS_URL=https://your-redis.upstash.io
REDIS_TOKEN=your-token-here
```

### 2. Install Queue System (Optional but Recommended)

```bash
pnpm add bullmq ioredis
```

### 3. Install Monitoring (Recommended)

```bash
pnpm add @sentry/nextjs
```

---

## Phase 2: Database Optimization (30 minutes)

### 1. Update Prisma Client with Connection Pooling

Edit `lib/prisma.ts`:

```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Connection pool configuration
prisma.$connect();
```

### 2. Update Database URL for Pooling

In `.env`, update your `DATABASE_URL`:

```env
# For Neon (recommended)
DATABASE_URL="postgresql://user:pass@host/db?pgbouncer=true&connection_limit=10"

# Or use Prisma Accelerate
DATABASE_URL="prisma://accelerate.prisma-data.net/?api_key=your-key"
```

### 3. Add Critical Indexes

Create `prisma/migrations/add_performance_indexes.sql`:

```sql
-- Product indexes
CREATE INDEX IF NOT EXISTS idx_products_category ON "Product"("categoryId");
CREATE INDEX IF NOT EXISTS idx_products_seller ON "Product"("sellerId");
CREATE INDEX IF NOT EXISTS idx_products_created ON "Product"("createdAt" DESC);

-- Order indexes
CREATE INDEX IF NOT EXISTS idx_orders_user ON "Order"("userId");
CREATE INDEX IF NOT EXISTS idx_orders_status ON "Order"("status");
CREATE INDEX IF NOT EXISTS idx_orders_created ON "Order"("createdAt" DESC);

-- OrderItem indexes
CREATE INDEX IF NOT EXISTS idx_order_items_order ON "OrderItem"("orderId");
CREATE INDEX IF NOT EXISTS idx_order_items_product ON "OrderItem"("productId");

-- User indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON "User"("email");
CREATE INDEX IF NOT EXISTS idx_users_phone ON "User"("phone");

-- Seller indexes
CREATE INDEX IF NOT EXISTS idx_sellers_status ON "Seller"("verificationStatus");
```

Run migration:
```bash
pnpm prisma migrate dev --name add_performance_indexes
```

---

## Phase 3: Implement Caching (1 hour)

### 1. Cache Categories

Update `app/api/categories/route.ts`:

```typescript
import { getCached, CacheKeys, CacheTTL } from '@/lib/cache';

export async function GET() {
  const categories = await getCached(
    CacheKeys.categories(),
    async () => {
      return await prisma.productCategory.findMany({
        include: {
          _count: {
            select: { products: true },
          },
        },
      });
    },
    { ttl: CacheTTL.DAY } // Cache for 24 hours
  );

  return NextResponse.json(categories);
}
```

### 2. Cache Product Listings

Update `app/api/products/route.ts`:

```typescript
import { getCached, CacheKeys, CacheTTL } from '@/lib/cache';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '20');
  const categoryId = searchParams.get('categoryId');

  const cacheKey = CacheKeys.products(page, limit, categoryId || undefined);

  const products = await getCached(
    cacheKey,
    async () => {
      return await prisma.product.findMany({
        where: categoryId ? { categoryId } : undefined,
        take: limit,
        skip: (page - 1) * limit,
        include: {
          images: true,
          category: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    },
    { ttl: CacheTTL.MEDIUM } // Cache for 5 minutes
  );

  return NextResponse.json(products);
}
```

### 3. Cache Settings

Update `app/api/settings/route.ts`:

```typescript
import { getCached, CacheKeys, CacheTTL } from '@/lib/cache';

export async function GET() {
  const settings = await getCached(
    CacheKeys.settings(),
    async () => {
      return await prisma.settings.findFirst();
    },
    { ttl: CacheTTL.LONG } // Cache for 1 hour
  );

  return NextResponse.json(settings);
}
```

---

## Phase 4: Add Rate Limiting (30 minutes)

### 1. Protect Authentication Endpoints

Update `app/api/auth/otp/send/route.ts`:

```typescript
import { withRateLimit, RateLimits, getIdentifier } from '@/lib/rate-limit';

export const POST = withRateLimit(
  RateLimits.otp,
  async (request: NextRequest) => {
    const body = await request.json();
    const { phone } = body;

    // Your existing OTP logic here
    
    return NextResponse.json({ success: true });
  }
);
```

### 2. Protect Checkout

Update `app/api/orders/create/route.ts`:

```typescript
import { withRateLimit, RateLimits } from '@/lib/rate-limit';

export const POST = withRateLimit(
  RateLimits.checkout,
  async (request: NextRequest) => {
    // Your existing order creation logic
    
    return NextResponse.json({ success: true, orderId });
  }
);
```

### 3. Protect Search

Update `app/api/products/search/route.ts`:

```typescript
import { withRateLimit, RateLimits } from '@/lib/rate-limit';

export const GET = withRateLimit(
  RateLimits.search,
  async (request: NextRequest) => {
    // Your existing search logic
    
    return NextResponse.json({ results });
  }
);
```

---

## Phase 5: Add Idempotency to Payments (1 hour)

### 1. Update Order Creation

Update `app/api/orders/create/route.ts`:

```typescript
import { withIdempotency, createOrderIdempotencyKey } from '@/lib/idempotency';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { items, userId, total } = body;

  // Generate idempotency key
  const idempotencyKey = createOrderIdempotencyKey(userId, items);

  const result = await withIdempotency(
    async () => {
      // Create order
      const order = await prisma.order.create({
        data: {
          userId,
          total,
          status: 'PENDING_PAYMENT',
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
      });

      return { success: true, orderId: order.id };
    },
    { key: idempotencyKey, ttl: 3600 } // 1 hour
  );

  return NextResponse.json(result);
}
```

### 2. Update M-Pesa Callback

Update `app/api/mpesa/callback/route.ts`:

```typescript
import { withIdempotency, createWebhookIdempotencyKey } from '@/lib/idempotency';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { CheckoutRequestID, ResultCode } = body.Body.stkCallback;

  const idempotencyKey = createWebhookIdempotencyKey('mpesa', CheckoutRequestID);

  const result = await withIdempotency(
    async () => {
      if (ResultCode === 0) {
        // Payment successful - update order
        await prisma.order.updateMany({
          where: { mpesaCheckoutRequestId: CheckoutRequestID },
          data: { status: 'CONFIRMED', paidAt: new Date() },
        });
      }

      return { success: true };
    },
    { key: idempotencyKey, ttl: 86400 } // 24 hours
  );

  return NextResponse.json(result);
}
```

---

## Phase 6: Add Circuit Breakers (30 minutes)

### 1. Protect M-Pesa Calls

Update `lib/mpesa.ts`:

```typescript
import { CircuitBreakers, callExternalAPI } from './circuit-breaker';

export async function initiateSTKPush(data: any) {
  return callExternalAPI(
    'mpesa-stk-push',
    async () => {
      // Your existing M-Pesa API call
      const response = await fetch(MPESA_API_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: JSON.stringify(data),
      });

      return response.json();
    },
    {
      timeout: 10000, // 10 seconds
      circuitBreaker: CircuitBreakers.mpesa,
      fallback: async () => ({
        success: false,
        message: 'Payment service temporarily unavailable. Please try again.',
      }),
    }
  );
}
```

### 2. Protect Email Sending

Update `lib/email-service.ts`:

```typescript
import { CircuitBreakers, callExternalAPI } from './circuit-breaker';
import { Queue } from './queue';

export async function sendEmail(to: string, subject: string, html: string) {
  return callExternalAPI(
    'email-send',
    async () => {
      const { resend } = await import('./resend');
      return await resend.emails.send({ to, subject, html, from: process.env.EMAIL_FROM! });
    },
    {
      timeout: 5000,
      circuitBreaker: CircuitBreakers.email,
      fallback: async () => {
        // Queue email for later delivery
        await Queue.sendEmail({ to, subject, html });
        return { success: true, queued: true };
      },
    }
  );
}
```

---

## Phase 7: Make Emails Async (30 minutes)

### 1. Queue Email Sending

Update all email sends to use queue:

```typescript
import { Queue } from '@/lib/queue';

// Instead of:
// await sendEmail(to, subject, html);

// Use:
await Queue.sendEmail({ to, subject, html });
```

### 2. Update Order Confirmation

Update `app/api/orders/create/route.ts`:

```typescript
// After order creation
await Queue.sendEmail({
  to: user.email,
  subject: 'Order Confirmation',
  html: orderConfirmationTemplate(order),
});

// Don't wait for email - return immediately
return NextResponse.json({ success: true, orderId: order.id });
```

---

## Phase 8: Add Monitoring (30 minutes)

### 1. Add Request Logging

Create `middleware.ts` in the root:

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { generateRequestId, createLogger, Metrics } from './lib/monitoring';

export function middleware(request: NextRequest) {
  const requestId = generateRequestId();
  const logger = createLogger({ requestId });
  const start = Date.now();

  // Log request
  logger.info('Request received', {
    method: request.method,
    url: request.url,
  });

  const response = NextResponse.next();
  response.headers.set('X-Request-ID', requestId);

  // Record metrics
  const duration = Date.now() - start;
  Metrics.recordLatency(request.nextUrl.pathname, duration, {
    method: request.method,
    status: response.status.toString(),
  });

  return response;
}

export const config = {
  matcher: '/api/:path*',
};
```

### 2. Add Health Check Endpoint

Create `app/api/health/route.ts`:

```typescript
import { checkHealth } from '@/lib/monitoring';

export async function GET() {
  const health = await checkHealth();
  
  return NextResponse.json(health, {
    status: health.status === 'healthy' ? 200 : 503,
  });
}
```

---

## Phase 9: Environment Variables

Update `.env` with all required variables:

```env
# Database (with pooling)
DATABASE_URL="postgresql://...?pgbouncer=true&connection_limit=10"

# Redis
REDIS_URL="https://your-redis.upstash.io"
REDIS_TOKEN="your-token"

# Feature Flags
ENABLE_RATE_LIMITING=true
ENABLE_CACHING=true
ENABLE_CIRCUIT_BREAKERS=true

# Monitoring
SENTRY_DSN="https://..."
SENTRY_AUTH_TOKEN="..."

# Existing variables
NEXT_PUBLIC_APP_URL="https://www.vendachain.com"
# ... rest of your variables
```

---

## Phase 10: Testing

### 1. Test Rate Limiting

```bash
# Send multiple requests quickly
for i in {1..10}; do
  curl http://localhost:3000/api/auth/otp/send \
    -X POST \
    -H "Content-Type: application/json" \
    -d '{"phone": "254712345678"}'
done

# Should see 429 after limit
```

### 2. Test Caching

```bash
# First request (cache miss)
time curl http://localhost:3000/api/categories

# Second request (cache hit - should be faster)
time curl http://localhost:3000/api/categories
```

### 3. Test Idempotency

```bash
# Send same order twice
curl http://localhost:3000/api/orders/create \
  -X POST \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: test-123" \
  -d '{"items": [...], "total": 1000}'

# Should return same order ID
```

---

## Deployment Checklist

Before deploying to production:

- [ ] Redis configured and tested
- [ ] Database indexes created
- [ ] Rate limiting enabled
- [ ] Caching implemented for hot paths
- [ ] Idempotency added to payment endpoints
- [ ] Circuit breakers configured
- [ ] Emails moved to queue
- [ ] Monitoring/logging added
- [ ] Health check endpoint working
- [ ] Environment variables set in Vercel
- [ ] Load testing completed
- [ ] Rollback plan documented

---

## Monitoring Dashboard

Track these metrics:

1. **Request Metrics**
   - Requests/second
   - P95 latency
   - Error rate

2. **Cache Metrics**
   - Hit rate
   - Miss rate
   - Eviction rate

3. **Queue Metrics**
   - Jobs waiting
   - Processing time
   - Failure rate

4. **Business Metrics**
   - Orders/hour
   - Payment success rate
   - Cart abandonment

---

## Next Steps

1. **Week 1**: Implement caching and rate limiting
2. **Week 2**: Add circuit breakers and idempotency
3. **Week 3**: Set up monitoring and load testing
4. **Ongoing**: Monitor, optimize, and iterate

---

**Questions?** Check `PRODUCTION-READINESS-PLAN.md` for detailed architecture documentation.
