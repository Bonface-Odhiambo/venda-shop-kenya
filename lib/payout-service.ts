import { prisma } from "./prisma";
import { PayoutRecipientType, PayoutStatus } from "@prisma/client";

/**
 * Calculate earnings for sellers and delivery partners for a given period
 */
export async function calculatePayouts(periodStart: Date, periodEnd: Date) {
  // Get global commission percentage
  const settings = await prisma.globalSettings.findFirst();
  const commissionPercentage = settings?.commissionPercentage || 7.0;

  // Calculate seller earnings
  const sellerEarnings = await calculateSellerEarnings(
    periodStart,
    periodEnd,
    commissionPercentage
  );

  // Calculate delivery partner earnings
  const deliveryEarnings = await calculateDeliveryPartnerEarnings(
    periodStart,
    periodEnd
  );

  return {
    sellers: sellerEarnings,
    deliveryPartners: deliveryEarnings,
    totalAmount:
      sellerEarnings.reduce((sum, s) => sum + s.amount, 0) +
      deliveryEarnings.reduce((sum, d) => sum + d.amount, 0),
  };
}

/**
 * Calculate earnings for each seller based on completed orders
 */
async function calculateSellerEarnings(
  periodStart: Date,
  periodEnd: Date,
  commissionPercentage: number
) {
  // Get all completed orders in the period with their items
  const orders = await prisma.order.findMany({
    where: {
      status: "COMPLETED",
      updatedAt: {
        gte: periodStart,
        lte: periodEnd,
      },
    },
    include: {
      items: {
        include: {
          product: {
            include: {
              seller: true,
            },
          },
        },
      },
    },
  });

  // Group earnings by seller
  const sellerEarningsMap = new Map<
    string,
    {
      sellerId: string;
      sellerName: string;
      amount: number;
      payoutMethod: string | null;
      payoutNumber: number | null;
      orderCount: number;
    }
  >();

  for (const order of orders) {
    for (const item of order.items) {
      const seller = item.product.seller;
      const itemTotal = item.pricePerOne * item.quantity;
      const commission = (itemTotal * commissionPercentage) / 100;
      const sellerEarning = itemTotal - commission;

      const existing = sellerEarningsMap.get(seller.id);
      if (existing) {
        existing.amount += sellerEarning;
        existing.orderCount += 1;
      } else {
        sellerEarningsMap.set(seller.id, {
          sellerId: seller.id,
          sellerName: seller.name,
          amount: sellerEarning,
          payoutMethod: seller.payoutMethod,
          payoutNumber: seller.payoutNumber,
          orderCount: 1,
        });
      }
    }
  }

  return Array.from(sellerEarningsMap.values());
}

/**
 * Calculate earnings for each delivery partner based on completed deliveries
 */
async function calculateDeliveryPartnerEarnings(
  periodStart: Date,
  periodEnd: Date
) {
  // Get all delivered orders in the period
  const orders = await prisma.order.findMany({
    where: {
      deliveryStatus: "DELIVERED",
      updatedAt: {
        gte: periodStart,
        lte: periodEnd,
      },
      deliveryPersonId: {
        not: null,
      },
    },
    include: {
      deliveryPerson: true,
    },
  });

  // Group earnings by delivery partner
  const deliveryEarningsMap = new Map<
    string,
    {
      deliveryPersonId: string;
      deliveryPersonName: string;
      amount: number;
      payoutMethod: string | null;
      payoutNumber: number | null;
      deliveryCount: number;
    }
  >();

  for (const order of orders) {
    if (!order.deliveryPerson) continue;

    const deliveryPerson = order.deliveryPerson;
    const deliveryFee = order.transportCost;

    const existing = deliveryEarningsMap.get(deliveryPerson.id);
    if (existing) {
      existing.amount += deliveryFee;
      existing.deliveryCount += 1;
    } else {
      deliveryEarningsMap.set(deliveryPerson.id, {
        deliveryPersonId: deliveryPerson.id,
        deliveryPersonName: deliveryPerson.name,
        amount: deliveryFee,
        payoutMethod: deliveryPerson.payoutMethod,
        payoutNumber: deliveryPerson.payoutNumber,
        deliveryCount: 1,
      });
    }
  }

  return Array.from(deliveryEarningsMap.values());
}

/**
 * Generate payout records for a given period
 */
export async function generatePayouts(periodStart: Date, periodEnd: Date) {
  const calculations = await calculatePayouts(periodStart, periodEnd);

  const payouts = [];

  // Create payout records for sellers
  for (const seller of calculations.sellers) {
    if (!seller.payoutMethod || !seller.payoutNumber) {
      console.warn(
        `Seller ${seller.sellerName} (${seller.sellerId}) has no payout method configured`
      );
      continue;
    }

    const payout = await prisma.payout.create({
      data: {
        recipientId: seller.sellerId,
        recipientType: PayoutRecipientType.SELLER,
        recipientName: seller.sellerName,
        amount: seller.amount,
        payoutMethod: seller.payoutMethod as any,
        payoutNumber: seller.payoutNumber,
        periodStart,
        periodEnd,
        status: PayoutStatus.PENDING,
      },
    });

    payouts.push(payout);
  }

  // Create payout records for delivery partners
  for (const delivery of calculations.deliveryPartners) {
    if (!delivery.payoutMethod || !delivery.payoutNumber) {
      console.warn(
        `Delivery partner ${delivery.deliveryPersonName} (${delivery.deliveryPersonId}) has no payout method configured`
      );
      continue;
    }

    const payout = await prisma.payout.create({
      data: {
        recipientId: delivery.deliveryPersonId,
        recipientType: PayoutRecipientType.DELIVERY_PERSON,
        recipientName: delivery.deliveryPersonName,
        amount: delivery.amount,
        payoutMethod: delivery.payoutMethod as any,
        payoutNumber: delivery.payoutNumber,
        periodStart,
        periodEnd,
        status: PayoutStatus.PENDING,
      },
    });

    payouts.push(payout);
  }

  return payouts;
}

/**
 * Get pending payouts
 */
export async function getPendingPayouts() {
  return await prisma.payout.findMany({
    where: {
      status: PayoutStatus.PENDING,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/**
 * Get all payouts with filters
 */
export async function getPayouts(filters?: {
  status?: PayoutStatus;
  recipientType?: PayoutRecipientType;
  periodStart?: Date;
  periodEnd?: Date;
}) {
  return await prisma.payout.findMany({
    where: {
      status: filters?.status,
      recipientType: filters?.recipientType,
      periodStart: filters?.periodStart ? { gte: filters.periodStart } : undefined,
      periodEnd: filters?.periodEnd ? { lte: filters.periodEnd } : undefined,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

/**
 * Mark payout as completed
 */
export async function markPayoutCompleted(
  payoutId: string,
  adminUserId: string,
  notes?: string
) {
  return await prisma.payout.update({
    where: { id: payoutId },
    data: {
      status: PayoutStatus.COMPLETED,
      processedAt: new Date(),
      processedBy: adminUserId,
      notes,
    },
  });
}

/**
 * Mark payout as failed
 */
export async function markPayoutFailed(
  payoutId: string,
  adminUserId: string,
  notes: string
) {
  return await prisma.payout.update({
    where: { id: payoutId },
    data: {
      status: PayoutStatus.FAILED,
      processedAt: new Date(),
      processedBy: adminUserId,
      notes,
    },
  });
}

/**
 * Get the last payout period end date
 */
export async function getLastPayoutPeriodEnd(): Promise<Date | null> {
  const lastPayout = await prisma.payout.findFirst({
    orderBy: {
      periodEnd: "desc",
    },
  });

  return lastPayout?.periodEnd || null;
}

/**
 * Get suggested next payout period (weekly)
 */
export function getNextPayoutPeriod(lastPeriodEnd?: Date | null): {
  start: Date;
  end: Date;
} {
  const now = new Date();
  
  if (!lastPeriodEnd) {
    // If no previous payout, start from 7 days ago
    const start = new Date(now);
    start.setDate(start.getDate() - 7);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    
    return { start, end };
  }

  // Next period starts right after the last period ended
  const start = new Date(lastPeriodEnd);
  start.setMilliseconds(start.getMilliseconds() + 1);
  
  // End is 7 days later
  const end = new Date(start);
  end.setDate(end.getDate() + 7);
  end.setHours(23, 59, 59, 999);
  
  // Don't go beyond current time
  if (end > now) {
    end.setTime(now.getTime());
  }
  
  return { start, end };
}
