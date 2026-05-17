import { prisma } from "@/lib/prisma";
import { UserDataManagement } from "../_components/user-data-management";

export default async function UsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      phoneNumber: true,
      role: true,
      emailVerified: true,
      createdAt: true,
      storeName: true,
      sellerStatus: true,
      deliveryPersonStatus: true,
      sellerLocation: {
        select: {
          locationName: true,
        },
      },
      deliveryPersonLocation: {
        select: {
          locationName: true,
        },
      },
      _count: {
        select: {
          orders: true,
          products: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          User Data Management
        </h1>
        <p className="text-gray-600 mt-2">
          Access and manage user information including contact details
        </p>
      </div>

      <UserDataManagement users={users} />
    </div>
  );
}
