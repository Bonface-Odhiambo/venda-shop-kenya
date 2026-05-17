# Production Readiness Verification Checklist

## Status: Pre-Deployment Verification

---

## ✅ 1. DB Connection Pooling (CRITICAL - Prevents #1 Outage)

### Current Status
- [x] Using Neon pooler endpoint (`-pooler.eu-central-1.aws.neon.tech`)
- [ ] **MISSING**: `pgbouncer=true` parameter in connection string
- [ ] **MISSING**: `connection_limit` parameter
- [ ] **NEEDS UPDATE**: Prisma client configuration for serverless

### Required Actions

**Update `.env` DATABASE_URL:**
```env
# BEFORE (current)
DATABASE_URL="postgresql://neondb_owner:npg_6itUWScok7gH@ep-floral-hill-a2ag7ite-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require"

# AFTER (required)
DATABASE_URL="postgresql://neondb_owner:npg_6itUWScok7gH@ep-floral-hill-a2ag7ite-pooler.eu-central-1.aws.neon.tech/neondb?sslmode=require&pgbouncer=true&connection_limit=10"
```

**Update `lib/prisma.ts`:**
```typescript
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['query', 'error'] : ['error'],
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Ensure connection on startup
prisma.$connect().catch((err) => {
  console.error('Failed to connect to database:', err);
});
```

**Why this matters:**
- Vercel can spin up 100+ function instances simultaneously
- Without pooling, each creates its own connections → DB connection explosion
- Neon has connection limits (varies by plan)
- PgBouncer pools connections efficiently for serverless

---

## ✅ 2. Non-Blocking External Services

### M-Pesa (Payment)
- [x] Async STK Push implemented
- [x] Webhook-based confirmation
- [ ] **NEEDS**: Idempotency on webhook
- [ ] **NEEDS**: Circuit breaker
- [ ] **NEEDS**: Timeout (10s max)

### Paystack (Card Payments)
- [x] Client-side payment flow
- [x] Webhook verification
- [ ] **NEEDS**: Idempotency on webhook
- [ ] **NEEDS**: Circuit breaker

### Resend (Email)
- [x] Email service exists
- [ ] **NEEDS**: Queue-based sending (non-blocking)
- [ ] **NEEDS**: Circuit breaker with fallback
- [ ] **NEEDS**: Timeout (5s max)

### OTP Service
- [x] OTP generation/verification exists
- [ ] **NEEDS**: Rate limiting (3/min per phone)
- [ ] **NEEDS**: Redis-based attempt tracking
- [ ] **NEEDS**: Short TTL (5 minutes)
- [ ] **NEEDS**: Circuit breaker

### Delivery API
- [x] Shipping cost calculation exists
- [ ] **NEEDS**: Redis caching (1 hour TTL)
- [ ] **NEEDS**: Fallback to flat rate
- [ ] **NEEDS**: Circuit breaker

---

## ✅ 3. Queue System

### Infrastructure
- [x] Queue library added (`bullmq`, `ioredis`)
- [x] Queue utilities created (`lib/queue.ts`)
- [ ] **NEEDS**: Redis connection configured
- [ ] **NEEDS**: Worker processes set up

### Queued Operations
- [ ] **NEEDS**: Email sending (order confirmations, OTP, receipts)
- [ ] **NEEDS**: Seller verification workflow
- [ ] **NEEDS**: Payment reconciliation
- [ ] **NEEDS**: Invoice generation
- [ ] **NEEDS**: Delivery tracking sync

### Priority
🔴 **HIGH**: Without queue, email/OTP delays block user requests

---

## ✅ 4. Caching + CDN

### Redis Caching
- [x] Redis client created (`lib/redis.ts`)
- [x] Cache utilities created (`lib/cache.ts`)
- [ ] **NEEDS**: Redis credentials in `.env`
- [ ] **NEEDS**: Cache implementation in API routes

### What to Cache
- [ ] **NEEDS**: Categories (24h TTL)
- [ ] **NEEDS**: Product listings (5min TTL)
- [ ] **NEEDS**: Settings (1h TTL)
- [ ] **NEEDS**: Shipping rates (1h TTL)
- [ ] **NEEDS**: Featured products (1h TTL)

### Next.js ISR/SSG
- [ ] **NEEDS**: Homepage as SSG
- [ ] **NEEDS**: Category pages as ISR (revalidate: 300)
- [ ] **NEEDS**: Product pages as ISR (revalidate: 600)

### CDN
- [x] Images on Tigris (S3-compatible)
- [x] Vercel Edge Network for static assets
- [ ] **VERIFY**: Proper cache headers on images

---

## ✅ 5. Rate Limiting + Bot Protection

### Infrastructure
- [x] Rate limit utilities created (`lib/rate-limit.ts`)
- [ ] **NEEDS**: Redis connection configured

### Protected Endpoints
- [ ] **NEEDS**: `/api/auth/otp/send` - 3 req/min per IP
- [ ] **NEEDS**: `/api/auth/otp/verify` - 5 req/min per IP
- [ ] **NEEDS**: `/api/products/search` - 60 req/min per IP
- [ ] **NEEDS**: `/api/products` - 100 req/min per IP
- [ ] **NEEDS**: `/api/orders/create` - 10 req/min per user
- [ ] **NEEDS**: `/api/become-seller` - 3 req/hour per IP

### Additional Protection
- [ ] **NEEDS**: Request size limits (1MB max body)
- [ ] **NEEDS**: Pagination on all list endpoints
- [ ] **NEEDS**: Query validation (prevent huge filters)

---

## ✅ 6. Observability + Monitoring

### Error Tracking
- [x] Sentry package added
- [ ] **NEEDS**: Sentry initialization
- [ ] **NEEDS**: `SENTRY_DSN` in environment variables
- [ ] **NEEDS**: Error boundaries in React components

### Logging
- [x] Structured logging utilities (`lib/monitoring.ts`)
- [ ] **NEEDS**: Request ID middleware
- [ ] **NEEDS**: Log aggregation (Vercel logs or external)

### Metrics
- [x] Metrics utilities created
- [ ] **NEEDS**: Track p95 latency per endpoint
- [ ] **NEEDS**: Track error rates
- [ ] **NEEDS**: Track DB connection count
- [ ] **NEEDS**: Track queue depth

### Alerts
- [ ] **NEEDS**: DB connections > 80% alert
- [ ] **NEEDS**: Webhook failure alert
- [ ] **NEEDS**: 5xx rate > 1% alert
- [ ] **NEEDS**: Queue backlog > 1000 alert

### Health Check
- [x] Health check endpoint created (`/api/health`)
- [ ] **NEEDS**: Verify it works
- [ ] **NEEDS**: Monitor it externally (UptimeRobot, etc.)

---

## ✅ 7. Idempotency (Prevents Double Charges)

### Infrastructure
- [x] Idempotency utilities created (`lib/idempotency.ts`)
- [ ] **NEEDS**: Redis connection configured

### Protected Endpoints
- [ ] **NEEDS**: `/api/orders/create` - idempotency key
- [ ] **NEEDS**: `/api/mpesa/callback` - webhook deduplication
- [ ] **NEEDS**: `/api/paystack/webhook` - webhook deduplication
- [ ] **NEEDS**: Payment initiation endpoints

---

## ✅ 8. Circuit Breakers (Prevents Cascading Failures)

### Infrastructure
- [x] Circuit breaker utilities created (`lib/circuit-breaker.ts`)
- [ ] **NEEDS**: Redis connection configured

### Protected Services
- [ ] **NEEDS**: M-Pesa API calls (5 failures → open 30s)
- [ ] **NEEDS**: Paystack API calls (5 failures → open 30s)
- [ ] **NEEDS**: Email service (10 failures → open 60s)
- [ ] **NEEDS**: Delivery API (5 failures → open 60s)
- [ ] **NEEDS**: OTP service (3 failures → open 30s)

---

## ✅ 9. Graceful Degradation

### Fallback Behaviors
- [x] Fallback utilities created (`lib/graceful-degradation.ts`)
- [ ] **NEEDS**: OTP down → password login fallback
- [ ] **NEEDS**: Email down → queue for later
- [ ] **NEEDS**: Delivery API down → flat rate shipping
- [ ] **NEEDS**: Payment webhook delayed → PENDING_PAYMENT status

---

## ✅ 10. Database Indexes (Performance)

### Required Indexes
- [ ] **NEEDS**: `idx_products_category` on Product(categoryId)
- [ ] **NEEDS**: `idx_products_seller` on Product(sellerId)
- [ ] **NEEDS**: `idx_products_created` on Product(createdAt DESC)
- [ ] **NEEDS**: `idx_orders_user` on Order(userId)
- [ ] **NEEDS**: `idx_orders_status` on Order(status)
- [ ] **NEEDS**: `idx_orders_created` on Order(createdAt DESC)
- [ ] **NEEDS**: `idx_users_email` on User(email)
- [ ] **NEEDS**: `idx_users_phone` on User(phone)

---

## Environment Variables Checklist

### Production (Vercel)
- [x] `DATABASE_URL` - **NEEDS UPDATE** (add pgbouncer=true)
- [ ] `REDIS_URL` - **MISSING**
- [ ] `REDIS_TOKEN` - **MISSING**
- [x] `NEXT_PUBLIC_APP_URL` - **NEEDS UPDATE** (set to production URL)
- [ ] `SENTRY_DSN` - **MISSING**
- [ ] `ENABLE_RATE_LIMITING=true` - **MISSING**
- [ ] `ENABLE_CACHING=true` - **MISSING**
- [ ] `ENABLE_CIRCUIT_BREAKERS=true` - **MISSING**

### Existing (OK)
- [x] M-Pesa credentials
- [x] Paystack credentials
- [x] Resend API key
- [x] S3/Tigris credentials
- [x] Better Auth secret

---

## Priority Order (Do This First)

### 🔴 CRITICAL (Do Before Any Deployment)
1. **Update DATABASE_URL** with `pgbouncer=true&connection_limit=10`
2. **Set up Redis** (Upstash free tier)
3. **Update Prisma client** configuration
4. **Add database indexes**

### 🟡 HIGH (Do This Week)
5. **Implement caching** on hot endpoints (categories, products, settings)
6. **Add rate limiting** on auth/search/checkout endpoints
7. **Add idempotency** to order creation and webhooks
8. **Queue email sending** (make non-blocking)

### 🟢 MEDIUM (Do Next Week)
9. **Add circuit breakers** to external services
10. **Set up Sentry** error tracking
11. **Implement ISR** for product/category pages
12. **Add monitoring/alerts**

---

## Load Testing Targets

Before going live, test:
- [ ] 100 concurrent users browsing products
- [ ] 50 concurrent checkouts
- [ ] 100 webhooks/second burst
- [ ] Search under load (1000 queries/min)

### Expected Performance
- P95 latency < 500ms (pages)
- P95 latency < 200ms (API)
- Error rate < 0.1%
- Handle 10,000 concurrent users

---

## Deployment Steps

1. **Update `.env` locally** with all required variables
2. **Test locally** with Redis and updated DB URL
3. **Run migrations** to add indexes
4. **Update Vercel environment variables**
5. **Deploy to preview** environment first
6. **Run smoke tests** on preview
7. **Deploy to production**
8. **Monitor health endpoint** for 24 hours
9. **Run load tests** on production

---

## Current Gaps Summary

### Must Fix Before Commit
1. ❌ DATABASE_URL missing `pgbouncer=true&connection_limit=10`
2. ❌ Prisma client needs serverless optimization
3. ❌ Redis credentials not configured
4. ❌ Database indexes not created

### Must Fix Before Production
5. ❌ Caching not implemented in API routes
6. ❌ Rate limiting not applied to endpoints
7. ❌ Idempotency not applied to payments
8. ❌ Email sending still blocking
9. ❌ Circuit breakers not integrated
10. ❌ Sentry not initialized

---

## Next Actions

1. **Fix DATABASE_URL** (2 min)
2. **Update Prisma client** (5 min)
3. **Add .env.example** with all required variables (5 min)
4. **Create database migration** for indexes (10 min)
5. **Commit infrastructure code** (now)
6. **Set up Redis** (15 min after commit)
7. **Implement caching** in API routes (1 hour)
8. **Add rate limiting** to endpoints (30 min)

---

**Status**: Infrastructure code ready, but needs configuration and integration before production deployment.

**Recommendation**: Commit the infrastructure code now, then follow the implementation guide to integrate it.
