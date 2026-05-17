import { prisma } from './prisma';
import { sendDisputeEmail } from './dispute-email-service';

export interface CreateDisputeInput {
  orderId: string;
  userId: string;
  category: string;
  description: string;
  desiredResolution: string;
  evidenceFiles?: Array<{
    fileUrl: string;
    fileName: string;
    fileType: string;
    description?: string;
  }>;
}

export interface UpdateDisputeStatusInput {
  disputeId: string;
  status: string;
  adminNotes?: string;
  resolution?: string;
  resolutionType?: string;
  refundAmount?: number;
  adminId: string;
}

export interface AddDisputeMessageInput {
  disputeId: string;
  senderId: string;
  senderType: 'CUSTOMER' | 'VENDOR' | 'ADMIN' | 'SYSTEM';
  message: string;
  isInternal?: boolean;
}

export async function createDispute(input: CreateDisputeInput) {
  const order = await prisma.order.findUnique({
    where: { id: input.orderId },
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
  });

  if (!order) {
    throw new Error('Order not found');
  }

  if (order.userId !== input.userId) {
    throw new Error('Unauthorized to create dispute for this order');
  }

  const deliveryDate = order.updatedAt;
  const daysSinceDelivery = Math.floor(
    (Date.now() - deliveryDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysSinceDelivery > 7 && order.status === 'COMPLETED') {
    throw new Error(
      'Dispute filing window has closed. Disputes must be filed within 7 days of delivery.'
    );
  }

  const dispute = await prisma.dispute.create({
    data: {
      orderId: input.orderId,
      userId: input.userId,
      category: input.category as any,
      description: input.description,
      desiredResolution: input.desiredResolution,
      status: 'PENDING_VENDOR_RESPONSE',
      priority: 'MEDIUM',
      evidence: input.evidenceFiles
        ? {
            create: input.evidenceFiles,
          }
        : undefined,
      messages: {
        create: {
          senderId: input.userId,
          senderType: 'CUSTOMER',
          message: `Dispute filed: ${input.description}`,
          isInternal: false,
        },
      },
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
        },
      },
      evidence: true,
      messages: true,
    },
  });

  await sendDisputeEmail({
    type: 'DISPUTE_CREATED',
    dispute,
    recipient: order.user,
  });

  const vendors = Array.from(
    new Set(order.items.map((item) => item.product.seller))
  );
  for (const vendor of vendors) {
    await sendDisputeEmail({
      type: 'VENDOR_DISPUTE_NOTIFICATION',
      dispute,
      recipient: vendor,
    });
  }

  return dispute;
}

export async function getDisputeById(disputeId: string) {
  return await prisma.dispute.findUnique({
    where: { id: disputeId },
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
      evidence: true,
      messages: {
        orderBy: { createdAt: 'asc' },
      },
    },
  });
}

export async function getAllDisputes(filters?: {
  status?: string;
  category?: string;
  priority?: string;
  userId?: string;
  vendorId?: string;
}) {
  const where: any = {};

  if (filters?.status) {
    where.status = filters.status;
  }

  if (filters?.category) {
    where.category = filters.category;
  }

  if (filters?.priority) {
    where.priority = filters.priority;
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

  return await prisma.dispute.findMany({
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
      evidence: true,
      messages: {
        orderBy: { createdAt: 'desc' },
        take: 1,
      },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function updateDisputeStatus(input: UpdateDisputeStatusInput) {
  const dispute = await prisma.dispute.findUnique({
    where: { id: input.disputeId },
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
    },
  });

  if (!dispute) {
    throw new Error('Dispute not found');
  }

  const updateData: any = {
    status: input.status,
    updatedAt: new Date(),
  };

  if (input.adminNotes) {
    updateData.adminNotes = input.adminNotes;
  }

  if (input.resolution) {
    updateData.resolution = input.resolution;
  }

  if (input.resolutionType) {
    updateData.resolutionType = input.resolutionType;
  }

  if (input.refundAmount !== undefined) {
    updateData.refundAmount = input.refundAmount;
  }

  if (input.status === 'ESCALATED_TO_PLATFORM') {
    updateData.escalatedAt = new Date();
  }

  if (input.status === 'RESOLVED' || input.status === 'CLOSED') {
    updateData.resolvedAt = new Date();
  }

  const updatedDispute = await prisma.dispute.update({
    where: { id: input.disputeId },
    data: updateData,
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
      evidence: true,
      messages: true,
    },
  });

  await sendDisputeEmail({
    type: 'DISPUTE_STATUS_UPDATED',
    dispute: updatedDispute,
    recipient: dispute.user,
  });

  return updatedDispute;
}

export async function addDisputeMessage(input: AddDisputeMessageInput) {
  const dispute = await prisma.dispute.findUnique({
    where: { id: input.disputeId },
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
    },
  });

  if (!dispute) {
    throw new Error('Dispute not found');
  }

  const message = await prisma.disputeMessage.create({
    data: {
      disputeId: input.disputeId,
      senderId: input.senderId,
      senderType: input.senderType,
      message: input.message,
      isInternal: input.isInternal || false,
    },
  });

  if (!input.isInternal) {
    if (input.senderType === 'ADMIN') {
      await sendDisputeEmail({
        type: 'ADMIN_MESSAGE',
        dispute,
        recipient: dispute.user,
        message: input.message,
      });
    }
  }

  return message;
}

export async function escalateDispute(disputeId: string, adminId: string) {
  return await updateDisputeStatus({
    disputeId,
    status: 'ESCALATED_TO_PLATFORM',
    adminNotes: 'Dispute escalated to platform for investigation',
    adminId,
  });
}

export async function getDisputeStatistics() {
  const totalDisputes = await prisma.dispute.count();
  const pendingDisputes = await prisma.dispute.count({
    where: { status: 'PENDING_VENDOR_RESPONSE' },
  });
  const escalatedDisputes = await prisma.dispute.count({
    where: { status: 'ESCALATED_TO_PLATFORM' },
  });
  const resolvedDisputes = await prisma.dispute.count({
    where: { status: 'RESOLVED' },
  });
  const underInvestigation = await prisma.dispute.count({
    where: { status: 'UNDER_INVESTIGATION' },
  });

  const disputesByCategory = await prisma.dispute.groupBy({
    by: ['category'],
    _count: true,
  });

  const disputesByStatus = await prisma.dispute.groupBy({
    by: ['status'],
    _count: true,
  });

  const averageResolutionTime = await prisma.$queryRaw<
    Array<{ avg: number }>
  >`
    SELECT AVG(EXTRACT(EPOCH FROM ("resolvedAt" - "createdAt")) / 86400) as avg
    FROM "dispute"
    WHERE "resolvedAt" IS NOT NULL
  `;

  return {
    totalDisputes,
    pendingDisputes,
    escalatedDisputes,
    resolvedDisputes,
    underInvestigation,
    disputesByCategory,
    disputesByStatus,
    averageResolutionDays: averageResolutionTime[0]?.avg || 0,
  };
}
