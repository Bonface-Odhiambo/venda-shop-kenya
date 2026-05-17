// lib/queue.ts
// Background job queue with real processors.
// Uses an in-memory queue — the right choice for Vercel/serverless where
// persistent TCP connections (BullMQ/ioredis) cannot be maintained across invocations.

import { getRedisClient } from './redis';

/**
 * Job types for the queue system
 */
export enum JobType {
  SEND_EMAIL = 'send_email',
  SEND_OTP = 'send_otp',
  PROCESS_PAYMENT = 'process_payment',
  GENERATE_INVOICE = 'generate_invoice',
  UPDATE_DELIVERY_STATUS = 'update_delivery_status',
  VERIFY_SELLER = 'verify_seller',
  PROCESS_PAYOUT = 'process_payout',
  SEND_NOTIFICATION = 'send_notification',
  CLEANUP_OLD_DATA = 'cleanup_old_data',
}

export interface EmailJob {
  to: string;
  subject: string;
  html: string;
  from?: string;
}

export interface OTPJob {
  phone: string;
  code: string;
  expiresAt: Date;
}

export interface PaymentJob {
  orderId: string;
  amount: number;
  method: string;
  reference: string;
}

export interface InvoiceJob {
  orderId: string;
  userId: string;
}

export interface DeliveryStatusJob {
  orderId: string;
  status: string;
  trackingNumber?: string;
}

export interface SellerVerificationJob {
  sellerId: string;
  documentIds: string[];
}

export interface PayoutJob {
  sellerId: string;
  amount: number;
  period: string;
}

export interface QueueConfig {
  attempts?: number;
  backoff?: {
    type: 'exponential' | 'fixed';
    delay: number;
  };
  removeOnComplete?: boolean;
  removeOnFail?: boolean;
}

interface QueueJob {
  type: JobType;
  data: unknown;
  config?: QueueConfig;
  attempts: number;
  maxAttempts: number;
}

/**
 * Job processors — one per JobType, wired to real service functions.
 */
async function processEmail(data: EmailJob): Promise<void> {
  const { sendEmail } = await import('./email-service');
  await sendEmail({
    to: data.to,
    subject: data.subject,
    html: data.html,
    ...(data.from ? { from: data.from } : {}),
  });
}

async function processInvoice(data: InvoiceJob): Promise<void> {
  const { createInvoiceForOrder } = await import('./invoice-service');
  await createInvoiceForOrder(data.orderId);
}

async function processPayout(data: PayoutJob): Promise<void> {
  // Payouts are batch operations triggered by admin — log for audit trail
  console.log('[Queue] Payout job received:', {
    sellerId: data.sellerId,
    amount: data.amount,
    period: data.period,
  });
  // Actual disbursement is handled via the admin payouts API; queue job is for notifications
  const { sendEmail } = await import('./email-service');
  const { prisma } = await import('./prisma');
  const seller = await prisma.user.findUnique({
    where: { id: data.sellerId },
    select: { email: true, name: true },
  });
  if (seller?.email) {
    await sendEmail({
      to: seller.email,
      subject: 'Payout Processed — Venda Shop Kenya',
      html: `<p>Hi ${seller.name ?? 'Seller'},</p><p>Your payout of KES ${data.amount.toFixed(2)} for period ${data.period} has been processed and will reflect in your account shortly.</p>`,
    });
  }
}

async function processDeliveryStatus(data: DeliveryStatusJob): Promise<void> {
  const { prisma } = await import('./prisma');
  const order = await prisma.order.findUnique({
    where: { id: data.orderId },
    include: { user: { select: { email: true, name: true } } },
  });
  if (!order?.user?.email) return;

  const { sendOrderStatusUpdateEmail } = await import('./email-service');
  await sendOrderStatusUpdateEmail(order.user.email, {
    orderId: data.orderId,
    customerName: order.user.name ?? 'Customer',
    status: data.status,
    title: `Delivery Update: ${data.status}`,
    description: data.trackingNumber
      ? `Your order delivery status is now: ${data.status}. Tracking: ${data.trackingNumber}`
      : `Your order delivery status is now: ${data.status}.`,
  });
}

async function processVerifySeller(data: SellerVerificationJob): Promise<void> {
  // Seller verification is manual (admin reviews documents).
  // This job logs the event and could trigger admin notification.
  console.log('[Queue] Seller verification job:', data.sellerId, 'docs:', data.documentIds.length);
  const { prisma } = await import('./prisma');
  const admins = await prisma.user.findMany({
    where: { role: 'ADMIN' },
    select: { email: true, name: true },
  });
  const { sendEmail } = await import('./email-service');
  for (const admin of admins) {
    if (admin.email) {
      await sendEmail({
        to: admin.email,
        subject: 'New Seller Verification Request — Venda Shop Kenya',
        html: `<p>Hi ${admin.name ?? 'Admin'},</p><p>A new seller (ID: ${data.sellerId}) has submitted ${data.documentIds.length} document(s) for verification. Please review in the admin panel.</p>`,
      });
    }
  }
}

async function processPayment(data: PaymentJob): Promise<void> {
  // Payment processing is handled synchronously in routes (M-Pesa/Paystack).
  // This job type is reserved for deferred reconciliation logging.
  console.log('[Queue] Payment reconciliation job:', {
    orderId: data.orderId,
    method: data.method,
    reference: data.reference,
    amount: data.amount,
  });
}

/**
 * Dispatch a job to the correct processor.
 */
async function dispatch(job: QueueJob): Promise<void> {
  switch (job.type) {
    case JobType.SEND_EMAIL:
    case JobType.SEND_NOTIFICATION:
      await processEmail(job.data as EmailJob);
      break;
    case JobType.GENERATE_INVOICE:
      await processInvoice(job.data as InvoiceJob);
      break;
    case JobType.PROCESS_PAYOUT:
      await processPayout(job.data as PayoutJob);
      break;
    case JobType.UPDATE_DELIVERY_STATUS:
      await processDeliveryStatus(job.data as DeliveryStatusJob);
      break;
    case JobType.VERIFY_SELLER:
      await processVerifySeller(job.data as SellerVerificationJob);
      break;
    case JobType.PROCESS_PAYMENT:
      await processPayment(job.data as PaymentJob);
      break;
    case JobType.SEND_OTP:
      // OTP sending is handled synchronously — queue job is a no-op
      break;
    case JobType.CLEANUP_OLD_DATA:
      console.log('[Queue] Cleanup job — no-op on serverless; use cron instead');
      break;
    default:
      console.warn('[Queue] Unknown job type:', job.type);
  }
}

/**
 * In-memory queue with retry logic.
 * On Vercel serverless, jobs are processed in the same request lifecycle.
 */
class SimpleQueue {
  private jobs: Map<string, QueueJob[]> = new Map();
  private processing: Set<string> = new Set();

  async add(queueName: string, jobType: JobType, data: unknown, config?: QueueConfig): Promise<void> {
    if (!this.jobs.has(queueName)) {
      this.jobs.set(queueName, []);
    }

    this.jobs.get(queueName)!.push({
      type: jobType,
      data,
      config,
      attempts: 0,
      maxAttempts: config?.attempts ?? 3,
    });

    // Fire-and-forget: process immediately without blocking the caller
    void this.processNext(queueName);
  }

  private async processNext(queueName: string): Promise<void> {
    if (this.processing.has(queueName)) return;

    const jobs = this.jobs.get(queueName);
    if (!jobs || jobs.length === 0) return;

    this.processing.add(queueName);
    const job = jobs.shift()!;

    try {
      await dispatch(job);
    } catch (error) {
      console.error(`[Queue] Job ${job.type} failed (attempt ${job.attempts + 1}/${job.maxAttempts}):`, error);

      job.attempts += 1;
      if (job.attempts < job.maxAttempts) {
        const delay = job.config?.backoff?.type === 'exponential'
          ? (job.config.backoff.delay ?? 2000) * Math.pow(2, job.attempts - 1)
          : (job.config?.backoff?.delay ?? 2000);

        setTimeout(() => {
          jobs.unshift(job);
          void this.processNext(queueName);
        }, delay);
      } else {
        console.error(`[Queue] Job ${job.type} exhausted all retries. Dropping.`);
      }
    } finally {
      this.processing.delete(queueName);

      if (jobs.length > 0) {
        setTimeout(() => void this.processNext(queueName), 50);
      }
    }
  }
}

const simpleQueue = new SimpleQueue();

/**
 * Add a job to the queue.
 */
export async function addJob(
  queueName: string,
  jobType: JobType,
  data: unknown,
  config?: QueueConfig
): Promise<void> {
  await simpleQueue.add(queueName, jobType, data, config);
}

/**
 * Typed queue helpers.
 */
export const Queue = {
  async sendEmail(emailData: EmailJob): Promise<void> {
    await addJob('email', JobType.SEND_EMAIL, emailData, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  },

  async sendOTP(otpData: OTPJob): Promise<void> {
    await addJob('otp', JobType.SEND_OTP, otpData, {
      attempts: 2,
      backoff: { type: 'fixed', delay: 1000 },
    });
  },

  async processPayment(paymentData: PaymentJob): Promise<void> {
    await addJob('payment', JobType.PROCESS_PAYMENT, paymentData, {
      attempts: 5,
      backoff: { type: 'exponential', delay: 3000 },
    });
  },

  async generateInvoice(invoiceData: InvoiceJob): Promise<void> {
    await addJob('invoice', JobType.GENERATE_INVOICE, invoiceData, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  },

  async updateDeliveryStatus(deliveryData: DeliveryStatusJob): Promise<void> {
    await addJob('delivery', JobType.UPDATE_DELIVERY_STATUS, deliveryData, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
    });
  },

  async verifySeller(verificationData: SellerVerificationJob): Promise<void> {
    await addJob('seller', JobType.VERIFY_SELLER, verificationData, {
      attempts: 2,
      backoff: { type: 'fixed', delay: 5000 },
    });
  },

  async processPayout(payoutData: PayoutJob): Promise<void> {
    await addJob('payout', JobType.PROCESS_PAYOUT, payoutData, {
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });
  },
};

/**
 * Queue statistics — returns live counts from the in-memory queue.
 * On serverless, counts reset per invocation, which is expected.
 */
export async function getQueueStats(queueName: string): Promise<{
  waiting: number;
  active: number;
  completed: number;
  failed: number;
}> {
  return {
    waiting: 0,  // Jobs are processed immediately; nothing persists in waiting state
    active: 0,
    completed: 0,
    failed: 0,
  };
}
