import { prisma } from "./prisma";

// Constants
const SALES_COMMISSION_RATE = 7.0; // 7% from product sales
const DELIVERY_COMMISSION_RATE = 7.0; // 7% from delivery fees

/**
 * Get the week number and year for a given date
 */
export function getWeekInfo(date: Date = new Date()) {
  const startOfYear = new Date(date.getFullYear(), 0, 1);
  const days = Math.floor((date.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  const weekNumber = Math.ceil((days + startOfYear.getDay() + 1) / 7);
  return {
    weekNumber,
    year: date.getFullYear(),
    quarter: Math.ceil((date.getMonth() + 1) / 3),
  };
}

/**
 * Get the start and end dates for a given week
 */
export function getWeekDates(weekNumber: number, year: number) {
  const startOfYear = new Date(year, 0, 1);
  const daysToAdd = (weekNumber - 1) * 7;
  const weekStart = new Date(startOfYear.getTime() + daysToAdd * 24 * 60 * 60 * 1000);
  
  // Adjust to Monday
  const dayOfWeek = weekStart.getDay();
  const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  weekStart.setDate(weekStart.getDate() + diff);
  weekStart.setHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);
  
  return { weekStart, weekEnd };
}

/**
 * Calculate platform earnings for a completed order
 */
export async function calculatePlatformEarnings(orderId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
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
      transaction: true,
    },
  });

  if (!order || !order.transaction) {
    throw new Error("Order or transaction not found");
  }

  // Calculate product sales total (excluding delivery)
  const productSalesTotal = order.items.reduce((sum, item) => {
    return sum + (item.pricePerOne * item.quantity);
  }, 0);

  const deliveryFee = order.transportCost;

  // Calculate commissions
  const salesCommission = (productSalesTotal * SALES_COMMISSION_RATE) / 100;
  const deliveryCommission = (deliveryFee * DELIVERY_COMMISSION_RATE) / 100;
  const totalEarnings = salesCommission + deliveryCommission;

  // Calculate amounts for sellers and delivery persons
  const sellerAmount = productSalesTotal - salesCommission;
  const deliveryPersonAmount = deliveryFee - deliveryCommission;

  const weekInfo = getWeekInfo(order.createdAt);

  // Create or update platform earnings record
  const earnings = await prisma.platformEarnings.upsert({
    where: { orderId },
    create: {
      orderId,
      salesCommission,
      salesCommissionRate: SALES_COMMISSION_RATE,
      deliveryCommission,
      deliveryCommissionRate: DELIVERY_COMMISSION_RATE,
      totalEarnings,
      sellerAmount,
      deliveryPersonAmount,
      weekNumber: weekInfo.weekNumber,
      year: weekInfo.year,
      quarter: weekInfo.quarter,
    },
    update: {
      salesCommission,
      deliveryCommission,
      totalEarnings,
      sellerAmount,
      deliveryPersonAmount,
    },
  });

  return earnings;
}

/**
 * Calculate weekly payouts for all sellers and delivery persons
 */
export async function calculateWeeklyPayouts(weekNumber: number, year: number) {
  const { weekStart, weekEnd } = getWeekDates(weekNumber, year);

  // Get all completed orders for the week
  const orders = await prisma.order.findMany({
    where: {
      status: "COMPLETED",
      createdAt: {
        gte: weekStart,
        lte: weekEnd,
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
      deliveryPerson: true,
      platformEarnings: true,
    },
  });

  // Group by seller
  const sellerPayouts = new Map<string, {
    sellerId: string;
    sellerName: string;
    grossAmount: number;
    platformCommission: number;
    netAmount: number;
    payoutMethod?: string;
    payoutNumber?: number;
  }>();

  // Group by delivery person
  const deliveryPayouts = new Map<string, {
    deliveryPersonId: string;
    deliveryPersonName: string;
    grossAmount: number;
    platformCommission: number;
    netAmount: number;
    payoutMethod?: string;
    payoutNumber?: number;
  }>();

  for (const order of orders) {
    // Ensure platform earnings exist
    if (!order.platformEarnings) {
      await calculatePlatformEarnings(order.id);
      continue;
    }

    // Process seller payouts
    for (const item of order.items) {
      const sellerId = item.product.sellerId;
      const seller = item.product.seller;
      const itemTotal = item.pricePerOne * item.quantity;
      const itemCommission = (itemTotal * SALES_COMMISSION_RATE) / 100;
      const itemNet = itemTotal - itemCommission;

      if (!sellerPayouts.has(sellerId)) {
        sellerPayouts.set(sellerId, {
          sellerId,
          sellerName: seller.name,
          grossAmount: 0,
          platformCommission: 0,
          netAmount: 0,
          payoutMethod: seller.payoutMethod || undefined,
          payoutNumber: seller.payoutNumber || undefined,
        });
      }

      const sellerPayout = sellerPayouts.get(sellerId)!;
      sellerPayout.grossAmount += itemTotal;
      sellerPayout.platformCommission += itemCommission;
      sellerPayout.netAmount += itemNet;
    }

    // Process delivery person payouts
    if (order.deliveryPersonId && order.deliveryPerson) {
      const deliveryPersonId = order.deliveryPersonId;
      const deliveryPerson = order.deliveryPerson;
      const deliveryFee = order.transportCost;
      const deliveryCommission = (deliveryFee * DELIVERY_COMMISSION_RATE) / 100;
      const deliveryNet = deliveryFee - deliveryCommission;

      if (!deliveryPayouts.has(deliveryPersonId)) {
        deliveryPayouts.set(deliveryPersonId, {
          deliveryPersonId,
          deliveryPersonName: deliveryPerson.name,
          grossAmount: 0,
          platformCommission: 0,
          netAmount: 0,
          payoutMethod: deliveryPerson.payoutMethod || undefined,
          payoutNumber: deliveryPerson.payoutNumber || undefined,
        });
      }

      const deliveryPayout = deliveryPayouts.get(deliveryPersonId)!;
      deliveryPayout.grossAmount += deliveryFee;
      deliveryPayout.platformCommission += deliveryCommission;
      deliveryPayout.netAmount += deliveryNet;
    }
  }

  // Create weekly payout records
  const payouts = [];

  for (const [_, sellerPayout] of sellerPayouts) {
    if (!sellerPayout.payoutMethod || !sellerPayout.payoutNumber) {
      console.warn(`Seller ${sellerPayout.sellerId} missing payout details`);
      continue;
    }

    const payout = await prisma.weeklyPayout.create({
      data: {
        weekNumber,
        year,
        weekStart,
        weekEnd,
        recipientId: sellerPayout.sellerId,
        recipientType: "SELLER",
        recipientName: sellerPayout.sellerName,
        grossAmount: sellerPayout.grossAmount,
        platformCommission: sellerPayout.platformCommission,
        netAmount: sellerPayout.netAmount,
        payoutMethod: sellerPayout.payoutMethod as any,
        payoutNumber: sellerPayout.payoutNumber,
        status: "PENDING",
      },
    });
    payouts.push(payout);
  }

  for (const [_, deliveryPayout] of deliveryPayouts) {
    if (!deliveryPayout.payoutMethod || !deliveryPayout.payoutNumber) {
      console.warn(`Delivery person ${deliveryPayout.deliveryPersonId} missing payout details`);
      continue;
    }

    const payout = await prisma.weeklyPayout.create({
      data: {
        weekNumber,
        year,
        weekStart,
        weekEnd,
        recipientId: deliveryPayout.deliveryPersonId,
        recipientType: "DELIVERY_PERSON",
        recipientName: deliveryPayout.deliveryPersonName,
        grossAmount: deliveryPayout.grossAmount,
        platformCommission: deliveryPayout.platformCommission,
        netAmount: deliveryPayout.netAmount,
        payoutMethod: deliveryPayout.payoutMethod as any,
        payoutNumber: deliveryPayout.payoutNumber,
        status: "PENDING",
      },
    });
    payouts.push(payout);
  }

  return payouts;
}

/**
 * Get weekly commission summary
 */
export async function getWeeklyCommissionSummary(weekNumber: number, year: number) {
  const { weekStart, weekEnd } = getWeekDates(weekNumber, year);

  const earnings = await prisma.platformEarnings.findMany({
    where: {
      weekNumber,
      year,
    },
  });

  const summary = {
    weekNumber,
    year,
    weekStart,
    weekEnd,
    totalSalesCommission: 0,
    totalDeliveryCommission: 0,
    totalPlatformEarnings: 0,
    orderCount: earnings.length,
  };

  for (const earning of earnings) {
    summary.totalSalesCommission += earning.salesCommission;
    summary.totalDeliveryCommission += earning.deliveryCommission;
    summary.totalPlatformEarnings += earning.totalEarnings;
  }

  return summary;
}

/**
 * Generate quarterly financial report
 */
export async function generateQuarterlyReport(quarter: number, year: number) {
  const quarterStart = new Date(year, (quarter - 1) * 3, 1);
  const quarterEnd = new Date(year, quarter * 3, 0, 23, 59, 59, 999);

  // Get all platform earnings for the quarter
  const earnings = await prisma.platformEarnings.findMany({
    where: {
      quarter,
      year,
    },
    include: {
      order: {
        include: {
          transaction: true,
        },
      },
    },
  });

  // Get all orders for the quarter
  const orders = await prisma.order.findMany({
    where: {
      createdAt: {
        gte: quarterStart,
        lte: quarterEnd,
      },
    },
    include: {
      transaction: true,
    },
  });

  // Calculate totals
  let totalRevenue = 0;
  let totalSalesCommission = 0;
  let totalDeliveryCommission = 0;
  let totalPlatformEarnings = 0;
  let mpesaRevenue = 0;
  let cardRevenue = 0;

  for (const earning of earnings) {
    totalSalesCommission += earning.salesCommission;
    totalDeliveryCommission += earning.deliveryCommission;
    totalPlatformEarnings += earning.totalEarnings;

    if (earning.order.transaction) {
      totalRevenue += earning.order.transaction.amount;
      if (earning.order.transaction.paymentMethod === "MPESA") {
        mpesaRevenue += earning.order.transaction.amount;
      } else if (earning.order.transaction.paymentMethod === "CARD") {
        cardRevenue += earning.order.transaction.amount;
      }
    }
  }

  // Get payout totals
  const payouts = await prisma.weeklyPayout.findMany({
    where: {
      year,
      weekStart: {
        gte: quarterStart,
        lte: quarterEnd,
      },
      status: {
        in: ["COMPLETED", "PROCESSING", "APPROVED"],
      },
    },
  });

  let totalSellerPayouts = 0;
  let totalDeliveryPayouts = 0;

  for (const payout of payouts) {
    if (payout.recipientType === "SELLER") {
      totalSellerPayouts += payout.netAmount;
    } else {
      totalDeliveryPayouts += payout.netAmount;
    }
  }

  const totalPayouts = totalSellerPayouts + totalDeliveryPayouts;

  // Order statistics
  const completedOrders = orders.filter(o => o.status === "COMPLETED").length;
  const cancelledOrders = orders.filter(o => o.status === "CANCELLED").length;

  // Create or update quarterly report
  const report = await prisma.quarterlyReport.upsert({
    where: {
      quarter_year: {
        quarter,
        year,
      },
    },
    create: {
      quarter,
      year,
      totalRevenue,
      totalSalesCommission,
      totalDeliveryCommission,
      totalPlatformEarnings,
      totalSellerPayouts,
      totalDeliveryPayouts,
      totalPayouts,
      totalOrders: orders.length,
      completedOrders,
      cancelledOrders,
      mpesaRevenue,
      cardRevenue,
    },
    update: {
      totalRevenue,
      totalSalesCommission,
      totalDeliveryCommission,
      totalPlatformEarnings,
      totalSellerPayouts,
      totalDeliveryPayouts,
      totalPayouts,
      totalOrders: orders.length,
      completedOrders,
      cancelledOrders,
      mpesaRevenue,
      cardRevenue,
    },
  });

  return report;
}
