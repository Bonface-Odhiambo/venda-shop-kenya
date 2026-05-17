import { prisma } from "@/lib/prisma";
import { SellersManagement } from "../_components/sellers-management";

export default async function SellersPage() {
  const sellers = await prisma.user.findMany({
    where: { role: "SELLER" },
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true,
      storeName: true,
      sellerStatus: true,
      createdAt: true,
      sellerLocation: {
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
      products: {
        select: {
          id: true,
        },
      },
      _count: {
        select: {
          products: true,
          orders: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Seller Management</h1>
        <p className="text-gray-600 mt-2">
          Manage seller applications and status
        </p>
      </div>

      <SellersManagement sellers={sellers} />
    </div>
  );
}
