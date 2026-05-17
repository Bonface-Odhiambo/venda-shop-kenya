# Error Monitoring Setup Guide

This document explains how error monitoring is configured in Venda Shop Kenya using Sentry.

## Overview

We use **Sentry** for comprehensive error tracking, performance monitoring, and user session replay. This helps us:

- Track and fix bugs quickly
- Monitor application performance
- Understand user behavior when errors occur
- Get real-time alerts for critical issues

## Configuration

### 1. Environment Variables

Add your Sentry DSN to `.env.local`:

```env
NEXT_PUBLIC_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
```

**To get your Sentry DSN:**
1. Go to [sentry.io](https://sentry.io)
2. Create a new project or use existing one
3. Copy the DSN from Project Settings > Client Keys (DSN)

### 2. Sentry Configuration Files

Already configured:
- `sentry.client.config.ts` - Client-side error tracking
- `sentry.server.config.ts` - Server-side error tracking
- `lib/error-monitoring.ts` - Custom error monitoring utilities

### 3. Features Enabled

#### Client-Side (Browser)
- Error tracking
- Performance monitoring (100% of transactions)
- Session replay (10% of sessions, 100% on errors)
- User context tracking

#### Server-Side (API Routes)
- Error tracking
- Performance monitoring
- Request context tracking

## Usage

### Basic Error Logging

```typescript
import { logError } from "@/lib/error-monitoring";

try {
  // Your code
} catch (error) {
  logError(error, {
    userId: user.id,
    userEmail: user.email,
    orderId: order.id,
  });
}
```

### Log Messages

```typescript
import { logMessage } from "@/lib/error-monitoring";

logMessage("Payment processing started", "info", {
  transactionId: transaction.id,
  amount: transaction.amount,
});
```

### Set User Context

```typescript
import { setUserContext } from "@/lib/error-monitoring";

// After login
setUserContext({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
});
```

### Clear User Context

```typescript
import { clearUserContext } from "@/lib/error-monitoring";

// On logout
clearUserContext();
```

### Track Custom Events

```typescript
import { trackEvent } from "@/lib/error-monitoring";

trackEvent("order_completed", {
  orderId: order.id,
  total: order.total,
  itemCount: order.items.length,
});
```

### Add Breadcrumbs

```typescript
import { addBreadcrumb } from "@/lib/error-monitoring";

addBreadcrumb("User clicked checkout button", "user-action", {
  cartTotal: cart.total,
  itemCount: cart.items.length,
});
```

### API Error Handler

```typescript
import { handleApiError } from "@/lib/error-monitoring";

export async function POST(request: NextRequest) {
  try {
    // Your API logic
  } catch (error) {
    const { error: message, status } = handleApiError(error, {
      userId: session.user.id,
      endpoint: "/api/orders/create",
    });
    return NextResponse.json({ error: message }, { status });
  }
}
```

### Wrap Functions with Error Monitoring

```typescript
import { withErrorMonitoring } from "@/lib/error-monitoring";

const processPayment = withErrorMonitoring(
  async (orderId: string) => {
    // Your payment processing logic
  },
  { context: "payment_processing" }
);
```

## Error Context

Always provide context when logging errors:

```typescript
interface ErrorContext {
  userId?: string;
  userEmail?: string;
  userRole?: string;
  orderId?: string;
  productId?: string;
  transactionId?: string;
  [key: string]: any;
}
```

## Best Practices

### 1. **Always Log Errors**
```typescript
// ❌ Bad
catch (error) {
  console.error(error);
}

// ✅ Good
catch (error) {
  logError(error, { userId, orderId });
  toast.error("Failed to process order");
}
```

### 2. **Provide Context**
```typescript
// ❌ Bad
logError(error);

// ✅ Good
logError(error, {
  userId: user.id,
  action: "checkout",
  orderId: order.id,
  total: order.total,
});
```

### 3. **Use Appropriate Log Levels**
```typescript
// Error - Something went wrong
logError(error, context, "error");

// Warning - Potential issue
logMessage("Payment took longer than expected", "warning", context);

// Info - General information
logMessage("Order created successfully", "info", context);
```

### 4. **Don't Log Sensitive Data**
```typescript
// ❌ Bad
logError(error, {
  password: user.password,
  creditCard: payment.cardNumber,
});

// ✅ Good
logError(error, {
  userId: user.id,
  paymentMethod: payment.method,
});
```

## Monitoring Dashboard

Access your Sentry dashboard at: [sentry.io](https://sentry.io)

### Key Metrics to Monitor

1. **Error Rate** - Errors per minute/hour
2. **Affected Users** - Number of users experiencing errors
3. **Performance** - API response times
4. **Session Replays** - Watch user sessions when errors occur

### Alerts

Set up alerts for:
- Critical errors (payment failures, order creation failures)
- High error rates
- Performance degradation
- New error types

## Testing Error Monitoring

### Development Testing

```typescript
// Test error logging
import { logError } from "@/lib/error-monitoring";

// Trigger a test error
logError(new Error("Test error"), {
  test: true,
  environment: "development",
});
```

### Production Testing

1. Deploy to production
2. Trigger a controlled error
3. Check Sentry dashboard
4. Verify error appears with correct context

## Troubleshooting

### Errors Not Appearing in Sentry

1. **Check DSN**: Ensure `NEXT_PUBLIC_SENTRY_DSN` is set
2. **Check Environment**: Sentry only sends errors if DSN is configured
3. **Check Network**: Ensure outbound requests to sentry.io are allowed
4. **Check Console**: Look for Sentry initialization messages

### Too Many Errors

1. **Filter Noise**: Ignore known non-critical errors
2. **Adjust Sample Rate**: Reduce `tracesSampleRate` in production
3. **Set Up Alerts**: Get notified only for critical issues

## Performance Impact

Sentry is designed to have minimal performance impact:

- **Client-side**: < 50KB gzipped
- **Server-side**: Minimal overhead
- **Session Replay**: Only 10% of sessions (configurable)

## Cost Management

Free tier includes:
- 5,000 errors/month
- 10,000 transactions/month
- 50 replays/month

For production, consider:
- Paid plan for higher limits
- Adjusting sample rates
- Filtering non-critical errors

## Support

For issues or questions:
- Sentry Docs: [docs.sentry.io](https://docs.sentry.io)
- Internal: Contact the development team
