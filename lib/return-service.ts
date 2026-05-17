import { prisma } from './prisma';
import { sendReturnEmail } from './return-email-service';

// Return window configuration based on product category
const RETURN_WINDOWS: Record<string, number> = {
  Electronics: 7,
  'Fashion & Apparel': 14,
  'Home & Furniture': 7,
  'Beauty Products': 7,
  'Food Items': 1,
  'Books & Media': 14,
  'Health Products': 7,
  Default: 7,
};

// Non-returnable categories
const NON_RETURNABLE_CATEGORIES = [
  'Custom/Personalized Items',
  'Digital Products',
];

export interface CreateReturnRequestInput {
  orderId: string;
  userId: string;
  returnReason: string;
  returnReasonDetails: string;
  requestType: 'REFUND' | 'EXCHANGE' | 'REPAIR';
  customerNotes?: string;
  items: Array<{
    orderItemId: string;
    quantity: number;
    reason?: string;
    condition: string;
  }>;
  evidenceFiles?: Array<{
    fileUrl: string;
    fileName: string;
    fileType: string;
    description?: string;
  }>;
}

export interface UpdateReturnStatusInput {
  returnRequestId: string;
  status: string;
  adminNotes?: string;
  inspectionNotes?: string;
  rejectionReason?: string;
  refundAmount?: number;
  refundMethod?: string;
  restockingFee?: number;
  shippingCostRefund?: number;
  adminId: string;
}

export async function validateReturnEligibility(orderId: string, userId: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: true,
      items: {
        include: {
          product: {
            include: {
              category: true,
            },
          },
        },
      },
      transaction: true,
    },
  });

  if (!order) {
    throw new Error('Order not found');
  }

  if (order.userId !== userId) {
    throw new Error('Unauthorized to request return for this order');
  }

  if (order.status !== 'COMPLETED') {
    throw new Error('Returns can only be requested for completed orders');
  }

  // Check if order has existing return request
  const existingReturn = await prisma.returnRequest.findFirst({
    where: {
      orderId,
      status: {
        notIn: ['REJECTED', 'CANCELLED'],
      },
    },
  });

  if (existingReturn) {
    throw new Error('A return request already exists for this order');
  }

  // Calculate days since delivery
  const deliveryDate = order.updatedAt;
  const daysSinceDelivery = Math.floor(
    (Date.now() - deliveryDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Get product category to determine return window
  const productCategory = order.items[0]?.product.category.name || 'Default';
  const returnWindow = RETURN_WINDOWS[productCategory] || RETURN_WINDOWS.Default;

  if (daysSinceDelivery > returnWindow) {
    throw new Error(
      `Return window has closed. Returns for ${productCategory} must be requested within ${returnWindow} days of delivery.`
    );
  }

  // Check if product category is non-returnable
  if (NON_RETURNABLE_CATEGORIES.includes(productCategory)) {
    throw new Error(`${productCategory} are not eligible for returns`);
  }

  return {
    eligible: true,
    returnWindow,
    daysSinceDelivery,
    order,
  };
}

export async function createReturnRequest(input: CreateReturnRequestInput) {
  // Validate eligibility
  const { order } = await validateReturnEligibility(input.orderId, input.userId);

  // Generate RA number
  const raNumber = `RA-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

  // Determine if pickup is free (our error) or customer pays
  const isFreePickup = [
    'DEFECTIVE',
    'WRONG_ITEM',
    'DAMAGED_DELIVERY',
    'MISREPRESENTATION',
    'MISSING_PARTS',
    'EXPIRED_PRODUCT',
  ].includes(input.returnReason);

  const returnRequest = await prisma.returnRequest.create({
    data: {
      orderId: input.orderId,
      userId: input.userId,
      returnReason: input.returnReason as any,
      returnReasonDetails: input.returnReasonDetails,
      requestType: input.requestType as any,
      customerNotes: input.customerNotes,
      raNumber,
      status: 'PENDING_APPROVAL',
      returnShippingCost: isFreePickup ? 0 : undefined,
      items: {
        create: input.items.map((item) => ({
          orderItemId: item.orderItemId,
          quantity: item.quantity,
          reason: item.reason,
          condition: item.condition as any,
        })),
      },
      evidence: input.evidenceFiles
        ? {
            create: input.evidenceFiles,
          }
        : undefined,
    },
    include: {
      order: {
        include: {
          user: true,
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
      },
      user: true,
      items: {
        include: {
          orderItem: {
            include: {
              product: true,
            },
          },
        },
      },
      evidence: true,
    },
  });

  // Send email notifications
  await sendReturnEmail({
    type: 'RETURN_REQUEST_CREATED',
    returnRequest,
    recipient: order.user,
  });

  return returnRequest;
}

export async function getReturnRequestById(returnRequestId: string) {
  return await prisma.returnRequest.findUnique({
    where: { id: returnRequestId },
    include: {
      order: {
        include: {
          user: true,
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
      },
      user: true,
      items: {
        include: {
          orderItem: {
            include: {
              product: true,
            },
          },
        },
      },
      evidence: true,
    },
  });
}

export async function getAllReturnRequests(filters?: {
  status?: string;
  userId?: string;
  vendorId?: string;
}) {
  const where: any = {};

  if (filters?.status) {
    where.status = filters.status;
  }

  if (filters?.userId) {
    where.userId = filters.userId;
  }

  if (filters?.vendorId) {
    where.order = {
      items: {
        some: {
          product: {
            sellerId: filters.vendorId,
          },
        },
      },
    };
  }

  return await prisma.returnRequest.findMany({
    where,
    include: {
      order: {
        include: {
          user: true,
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
      },
      user: true,
      items: {
        include: {
          orderItem: {
            include: {
              product: true,
            },
          },
        },
      },
      evidence: true,
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateReturnStatus(input: UpdateReturnStatusInput) {
  const returnRequest = await prisma.returnRequest.findUnique({
    where: { id: input.returnRequestId },
    include: {
      order: {
        include: {
          user: true,
          transaction: true,
        },
      },
      user: true,
      items: {
        include: {
          orderItem: {
            include: {
              product: true,
            },
          },
        },
      },
    },
  });

  if (!returnRequest) {
    throw new Error('Return request not found');
  }

  const updateData: any = {
    status: input.status,
    updatedAt: new Date(),
  };

  if (input.adminNotes) {
    updateData.adminNotes = input.adminNotes;
  }

  if (input.inspectionNotes) {
    updateData.inspectionNotes = input.inspectionNotes;
  }

  if (input.rejectionReason) {
    updateData.rejectionReason = input.rejectionReason;
  }

  if (input.refundAmount !== undefined) {
    updateData.refundAmount = input.refundAmount;
  }

  if (input.refundMethod) {
    updateData.refundMethod = input.refundMethod;
  }

  if (input.restockingFee !== undefined) {
    updateData.restockingFee = input.restockingFee;
  }

  if (input.shippingCostRefund !== undefined) {
    updateData.shippingCostRefund = input.shippingCostRefund;
  }

  // Set timestamps based on status
  if (input.status === 'APPROVED') {
    updateData.approvedAt = new Date();
  } else if (input.status === 'REJECTED') {
    updateData.rejectedAt = new Date();
  } else if (input.status === 'RECEIVED') {
    updateData.receivedAt = new Date();
  } else if (input.status === 'INSPECTING') {
    updateData.inspectedAt = new Date();
  } else if (input.status === 'REFUND_COMPLETED') {
    updateData.refundProcessedAt = new Date();
  }

  const updatedReturn = await prisma.returnRequest.update({
    where: { id: input.returnRequestId },
    data: updateData,
    include: {
      order: {
        include: {
          user: true,
          transaction: true,
        },
      },
      user: true,
      items: {
        include: {
          orderItem: {
            include: {
              product: true,
            },
          },
        },
      },
      evidence: true,
    },
  });

  // Send email notification
  await sendReturnEmail({
    type: 'RETURN_STATUS_UPDATED',
    returnRequest: updatedReturn,
    recipient: returnRequest.user,
  });

  return updatedReturn;
}

export async function approveReturn(
  returnRequestId: string,
  adminId: string,
  pickupDate?: Date
) {
  const returnRequest = await getReturnRequestById(returnRequestId);

  if (!returnRequest) {
    throw new Error('Return request not found');
  }

  const updateData: any = {
    status: 'APPROVED',
    approvedAt: new Date(),
  };

  if (pickupDate) {
    updateData.pickupScheduled = true;
    updateData.pickupDate = pickupDate;
  }

  const updated = await prisma.returnRequest.update({
    where: { id: returnRequestId },
    data: updateData,
    include: {
      order: {
        include: {
          user: true,
        },
      },
      user: true,
    },
  });

  await sendReturnEmail({
    type: 'RETURN_APPROVED',
    returnRequest: updated,
    recipient: updated.user,
  });

  return updated;
}

export async function rejectReturn(
  returnRequestId: string,
  adminId: string,
  rejectionReason: string
) {
  const returnRequest = await getReturnRequestById(returnRequestId);

  if (!returnRequest) {
    throw new Error('Return request not found');
  }

  const updated = await prisma.returnRequest.update({
    where: { id: returnRequestId },
    data: {
      status: 'REJECTED',
      rejectedAt: new Date(),
      rejectionReason,
    },
    include: {
      order: {
        include: {
          user: true,
        },
      },
      user: true,
    },
  });

  await sendReturnEmail({
    type: 'RETURN_REJECTED',
    returnRequest: updated,
    recipient: updated.user,
  });

  return updated;
}

export async function calculateRefundAmount(
  returnRequest: any,
  deductions: {
    restockingFee?: number;
    shippingCost?: number;
    damageFee?: number;
  } = {}
) {
  const orderTotal = returnRequest.order.transaction?.amount || 0;
  let refundAmount = orderTotal;

  // Apply restocking fee for change of mind returns
  if (returnRequest.returnReason === 'CHANGE_OF_MIND') {
    const restockingFee = deductions.restockingFee || orderTotal * 0.1; // 10% default
    refundAmount -= restockingFee;
  }

  // Deduct shipping if not our error
  if (
    !['DEFECTIVE', 'WRONG_ITEM', 'DAMAGED_DELIVERY', 'MISREPRESENTATION'].includes(
      returnRequest.returnReason
    )
  ) {
    refundAmount -= deductions.shippingCost || 0;
  }

  // Deduct damage fees if applicable
  if (deductions.damageFee) {
    refundAmount -= deductions.damageFee;
  }

  return Math.max(0, refundAmount);
}

export async function getReturnStatistics() {
  const totalReturns = await prisma.returnRequest.count();
  const pendingReturns = await prisma.returnRequest.count({
    where: { status: 'PENDING_APPROVAL' },
  });
  const approvedReturns = await prisma.returnRequest.count({
    where: { status: 'APPROVED' },
  });
  const rejectedReturns = await prisma.returnRequest.count({
    where: { status: 'REJECTED' },
  });
  const completedReturns = await prisma.returnRequest.count({
    where: { status: 'COMPLETED' },
  });

  const returnsByReason = await prisma.returnRequest.groupBy({
    by: ['returnReason'],
    _count: true,
  });

  const returnsByStatus = await prisma.returnRequest.groupBy({
    by: ['status'],
    _count: true,
  });

  const averageProcessingTime = await prisma.$queryRaw<Array<{ avg: number }>>`
    SELECT AVG(EXTRACT(EPOCH FROM ("refundProcessedAt" - "createdAt")) / 86400) as avg
    FROM "return_request"
    WHERE "refundProcessedAt" IS NOT NULL
  `;

  return {
    totalReturns,
    pendingReturns,
    approvedReturns,
    rejectedReturns,
    completedReturns,
    returnsByReason,
    returnsByStatus,
    averageProcessingDays: averageProcessingTime[0]?.avg || 0,
  };
}
