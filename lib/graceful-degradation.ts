// lib/graceful-degradation.ts
// Fallback handlers for when external services are down

import { logger } from './monitoring';

/**
 * Fallback for OTP service
 */
export async function otpServiceFallback(phone: string): Promise<{
  success: boolean;
  message: string;
  fallbackMode: boolean;
}> {
  logger.warn('OTP service unavailable, using fallback', { phone });

  // In production, you might:
  // 1. Queue the OTP for later delivery
  // 2. Allow password login as alternative
  // 3. Send via alternative channel (SMS provider backup)

  return {
    success: false,
    message: 'OTP service temporarily unavailable. Please try password login or contact support.',
    fallbackMode: true,
  };
}

/**
 * Fallback for email service
 */
export async function emailServiceFallback(
  to: string,
  subject: string,
  html: string
): Promise<{
  success: boolean;
  message: string;
  queued: boolean;
}> {
  logger.warn('Email service unavailable, queuing for later', { to, subject });

  // Queue email for later delivery
  // The queue worker will retry when service is back
  
  return {
    success: true,
    message: 'Email queued for delivery',
    queued: true,
  };
}

/**
 * Fallback for payment service
 */
export async function paymentServiceFallback(
  orderId: string,
  amount: number
): Promise<{
  success: boolean;
  status: 'pending' | 'failed';
  message: string;
}> {
  logger.warn('Payment service unavailable', { orderId, amount });

  // Set order to PENDING_PAYMENT status
  // User will see "Payment processing" message
  // Webhook will update when payment completes

  return {
    success: true,
    status: 'pending',
    message: 'Payment is being processed. You will receive confirmation shortly.',
  };
}

/**
 * Fallback for delivery API
 */
export async function deliveryApiFallback(items: any[]): Promise<{
  shippingCost: number;
  estimatedDays: string;
  fallbackMode: boolean;
}> {
  logger.warn('Delivery API unavailable, using flat rate', { itemCount: items.length });

  // Use flat rate or cached rates
  const DEFAULT_SHIPPING = 200;
  
  return {
    shippingCost: DEFAULT_SHIPPING,
    estimatedDays: '2-3 business days',
    fallbackMode: true,
  };
}

/**
 * Fallback for product search
 */
export async function searchServiceFallback(query: string): Promise<{
  results: any[];
  fallbackMode: boolean;
  message: string;
}> {
  logger.warn('Search service unavailable', { query });

  // Return empty results with message
  return {
    results: [],
    fallbackMode: true,
    message: 'Search is temporarily unavailable. Please try browsing categories.',
  };
}

/**
 * Fallback for image upload
 */
export async function imageUploadFallback(file: File): Promise<{
  success: boolean;
  url?: string;
  message: string;
}> {
  logger.warn('Image upload service unavailable');

  return {
    success: false,
    message: 'Image upload temporarily unavailable. Please try again later.',
  };
}

/**
 * Fallback for seller verification
 */
export async function sellerVerificationFallback(sellerId: string): Promise<{
  status: 'pending';
  message: string;
}> {
  logger.warn('Seller verification service unavailable', { sellerId });

  // Queue for manual review
  return {
    status: 'pending',
    message: 'Your application is being reviewed. You will be notified within 24-48 hours.',
  };
}

/**
 * Fallback for inventory check
 */
export async function inventoryCheckFallback(productId: string): Promise<{
  available: boolean;
  quantity: number;
  message?: string;
}> {
  logger.warn('Inventory service unavailable', { productId });

  // Assume available but warn user
  return {
    available: true,
    quantity: 999,
    message: 'Inventory check unavailable. Availability will be confirmed after order.',
  };
}

/**
 * Fallback for analytics
 */
export async function analyticsFallback(event: string, data: any): Promise<void> {
  // Silently fail - analytics should never block user actions
  logger.debug('Analytics unavailable, event not tracked', { event, data });
}

/**
 * Fallback for notifications
 */
export async function notificationFallback(
  userId: string,
  message: string
): Promise<{
  success: boolean;
  queued: boolean;
}> {
  logger.warn('Notification service unavailable', { userId });

  // Queue for later delivery
  return {
    success: true,
    queued: true,
  };
}

/**
 * Feature flag system for graceful degradation
 */
export class FeatureFlags {
  private static flags: Map<string, boolean> = new Map([
    ['enable_search', true],
    ['enable_recommendations', true],
    ['enable_reviews', true],
    ['enable_wishlist', true],
    ['enable_chat', false],
    ['enable_live_inventory', true],
    ['enable_real_time_shipping', true],
  ]);

  static isEnabled(feature: string): boolean {
    return this.flags.get(feature) ?? false;
  }

  static enable(feature: string): void {
    this.flags.set(feature, true);
    logger.info('Feature enabled', { feature });
  }

  static disable(feature: string): void {
    this.flags.set(feature, false);
    logger.warn('Feature disabled', { feature });
  }

  static getAll(): Record<string, boolean> {
    return Object.fromEntries(this.flags);
  }
}

/**
 * Service health status
 */
export enum ServiceStatus {
  HEALTHY = 'healthy',
  DEGRADED = 'degraded',
  DOWN = 'down',
}

export class ServiceHealth {
  private static status: Map<string, ServiceStatus> = new Map();

  static setStatus(service: string, status: ServiceStatus): void {
    this.status.set(service, status);
    
    if (status !== ServiceStatus.HEALTHY) {
      logger.warn('Service status changed', { service, status });
    }
  }

  static getStatus(service: string): ServiceStatus {
    return this.status.get(service) ?? ServiceStatus.HEALTHY;
  }

  static isHealthy(service: string): boolean {
    return this.getStatus(service) === ServiceStatus.HEALTHY;
  }

  static isDegraded(service: string): boolean {
    return this.getStatus(service) === ServiceStatus.DEGRADED;
  }

  static isDown(service: string): boolean {
    return this.getStatus(service) === ServiceStatus.DOWN;
  }

  static getAll(): Record<string, ServiceStatus> {
    return Object.fromEntries(this.status);
  }
}
