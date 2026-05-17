import { prisma } from "@/lib/prisma";
import { DealsManagement } from "../_components/deals-management";

export default async function DealsPage() {
  const dealRequests = await prisma.dealRequest.findMany({
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phoneNumber: true,
          role: true,
          storeName: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Deals Management</h1>
        <p className="text-gray-600 mt-2">
          Manage partnership requests and business deals
        </p>
      </div>

      <DealsManagement dealRequests={dealRequests} />
    </div>
  );
}
