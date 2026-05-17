import { prisma } from "./prisma";
import { sendDeliveryAssignmentEmail } from "./email-service";

/**
 * Automatically assigns an order to the delivery person with the least active deliveries
 * @param orderId - The ID of the order to assign
 * @returns The assigned delivery person's ID or null if no delivery person is available
 */
export async function autoAssignDelivery(orderId: string): Promise<string | null> {
  try {
    // Get all approved delivery persons
    const deliveryPersons = await prisma.user.findMany({
      where: {
        role: "DELIVERY_PERSON",
        deliveryPersonStatus: "APPROVED",
      },
      include: {
        deliveryAssignments: {
          where: {
            deliveryStatus: {
              in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
            },
          },
        },
      },
    });

    if (deliveryPersons.length === 0) {
      console.log("No approved delivery persons available");
      return null;
    }

    // Sort by number of active deliveries (ascending)
    const sortedDeliveryPersons = deliveryPersons.sort(
      (a, b) => a.deliveryAssignments.length - b.deliveryAssignments.length
    );

    // Get the delivery person with the least active deliveries
    const assignedDeliveryPerson = sortedDeliveryPersons[0];

    // Update the order with the assigned delivery person
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        deliveryPersonId: assignedDeliveryPerson.id,
        deliveryStatus: "ASSIGNED",
      },
      include: {
        items: true,
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // Create a history entry
    await prisma.orderHistoryItem.create({
      data: {
        orderId,
        title: "Delivery Assigned",
        description: `Order assigned to delivery person: ${assignedDeliveryPerson.name}`,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });

    // Send delivery assignment email to the delivery person
    try {
      await sendDeliveryAssignmentEmail(assignedDeliveryPerson.email, {
        deliveryPersonName: assignedDeliveryPerson.name,
        orderId: orderId,
        customerName: updatedOrder.user?.name || "Customer",
        deliveryAddress: updatedOrder.deliveryAddress || "",
        deliveryPhone: updatedOrder.deliveryPhone || "",
        itemCount: updatedOrder.items.length,
      });
    } catch (emailError) {
      console.error("Failed to send delivery assignment email:", emailError);
      // Don't fail the assignment if email fails
    }

    console.log(
      `Order ${orderId} assigned to ${assignedDeliveryPerson.name} (${assignedDeliveryPerson.deliveryAssignments.length} active deliveries)`
    );

    return assignedDeliveryPerson.id;
  } catch (error) {
    console.error("Error auto-assigning delivery:", error);
    return null;
  }
}

/**
 * Gets delivery statistics for a delivery person
 */
export async function getDeliveryPersonStats(deliveryPersonId: string) {
  const stats = await prisma.order.groupBy({
    by: ["deliveryStatus"],
    where: {
      deliveryPersonId,
    },
    _count: {
      id: true,
    },
  });

  const totalDeliveries = await prisma.order.count({
    where: {
      deliveryPersonId,
      deliveryStatus: "DELIVERED",
    },
  });

  const activeDeliveries = await prisma.order.count({
    where: {
      deliveryPersonId,
      deliveryStatus: {
        in: ["ASSIGNED", "PICKED_UP", "IN_TRANSIT"],
      },
    },
  });

  return {
    stats,
    totalDeliveries,
    activeDeliveries,
  };
}
