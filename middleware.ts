import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { rateLimit, getIdentifier, getAuthIdentifier, RateLimits } from './lib/rate-limit';

// Routes that require authentication
const protectedRoutes = [
  '/admin',
  '/seller',
  '/delivery-partner',
  '/profile',
  '/orders',
  '/settings',
];

// Routes that require admin role
const adminRoutes = ['/admin', '/register-admin'];

// Routes that require seller role
const sellerRoutes = ['/seller'];

// Routes that require delivery person role
const deliveryRoutes = ['/delivery-partner'];

// API routes with specific rate limits
const rateLimitedRoutes = [
  { path: '/api/auth', config: RateLimits.auth, useAuthIdentifier: true },
  { path: '/api/auth/otp', config: RateLimits.otp, useAuthIdentifier: true },
  { path: '/api/products', config: RateLimits.browse },
  { path: '/api/orders', config: RateLimits.checkout },
  { path: '/api/reviews', config: RateLimits.review },
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Skip rate limiting in development if flag is set
  if (process.env.DISABLE_RATE_LIMIT === 'true' && process.env.NODE_ENV === 'development') {
    return NextResponse.next();
  }

  // 1. Security Headers (apply to all routes)
  const response = NextResponse.next();
  
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'origin-when-cross-origin');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  // 2. Rate Limiting for API routes
  if (pathname.startsWith('/api/')) {
    // Skip rate limiting for auth signin redirect endpoint
    if (pathname === '/api/auth/signin' || pathname.startsWith('/api/auth/signin?')) {
      return response;
    }
    
    // Find matching rate limit config
    const rateLimitConfig = rateLimitedRoutes.find(route => 
      pathname.startsWith(route.path)
    );

    if (rateLimitConfig) {
      let identifier: string;
      
      // For auth endpoints, try to extract email from request body for better rate limiting
      if (rateLimitConfig.useAuthIdentifier && request.method === 'POST') {
        try {
          const clonedRequest = request.clone();
          const body = await clonedRequest.json();
          const email = body.email || body.username || body.phone;
          identifier = getAuthIdentifier(request, email);
        } catch {
          // If we can't parse body, fall back to IP-based
          identifier = getAuthIdentifier(request);
        }
      } else {
        identifier = getIdentifier(request);
      }
      
      const result = await rateLimit(identifier, rateLimitConfig.config);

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

      // Add rate limit headers to response
      response.headers.set('X-RateLimit-Limit', result.limit.toString());
      response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
      response.headers.set('X-RateLimit-Reset', result.reset.toString());
    } else {
      // Default API rate limit
      const identifier = getIdentifier(request);
      const result = await rateLimit(identifier, RateLimits.api);

      if (!result.success) {
        return NextResponse.json(
          {
            error: 'Too many requests',
            message: 'Rate limit exceeded. Please try again later.',
          },
          { status: 429 }
        );
      }

      response.headers.set('X-RateLimit-Limit', result.limit.toString());
      response.headers.set('X-RateLimit-Remaining', result.remaining.toString());
      response.headers.set('X-RateLimit-Reset', result.reset.toString());
    }
  }

  // 3. Authentication Check for Protected Routes
  // Note: Better Auth handles session validation internally
  // This middleware adds an extra layer of protection at the edge
  
  // Check if route requires authentication
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));
  
  if (isProtectedRoute) {
    // Check for session cookie
    const sessionToken = request.cookies.get('better-auth.session_token');
    

    
    if (!sessionToken) {
      // Debug: Log why redirecting
      if (process.env.NODE_ENV === 'production') {
        console.log(`🚫 Redirecting to login: No session token found for ${pathname}`);
      }
      
      // Redirect to login for non-API routes
      if (!pathname.startsWith('/api/')) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect', pathname);
        return NextResponse.redirect(loginUrl);
      }
      
      // Return 401 for API routes
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Authentication required' },
        { status: 401 }
      );
    }
  }

  // Request logging handled by Sentry

  // 5. CORS Headers for API routes (if needed)
  if (pathname.startsWith('/api/')) {
    response.headers.set('Access-Control-Allow-Credentials', 'true');
    response.headers.set('Access-Control-Allow-Origin', process.env.NEXT_PUBLIC_APP_URL || '*');
    response.headers.set('Access-Control-Allow-Methods', 'GET,DELETE,PATCH,POST,PUT');
    response.headers.set(
      'Access-Control-Allow-Headers',
      'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );
  }

  return response;
}

// Configure which routes the middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
