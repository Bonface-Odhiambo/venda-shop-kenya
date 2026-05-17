import { prisma } from "@/lib/prisma";
import { DeliveryManagement } from "../_components/delivery-management";

export default async function DeliveryPage() {
  const deliveryPersons = await prisma.user.findMany({
    where: { role: "DELIVERY_PERSON" },
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true,
      deliveryPersonStatus: true,
      createdAt: true,
      deliveryPersonLocation: {
        select: {
          locationName: true,
          latitude: true,
          longitude: true,
        },
      },
      kycDocuments: {
        where: {
          fileType: "KYC_DOCUMENT",
        },
        select: {
          id: true,
          url: true,
          name: true,
          title: true,
          sizeBytes: true,
          uploadedAt: true,
        },
        orderBy: {
          uploadedAt: "desc",
        },
      },
      _count: {
        select: {
          orders: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Delivery Management
        </h1>
        <p className="text-gray-600 mt-2">
          Manage delivery person applications and performance
        </p>
      </div>

      <DeliveryManagement deliveryPersons={deliveryPersons} />
    </div>
  );
}
