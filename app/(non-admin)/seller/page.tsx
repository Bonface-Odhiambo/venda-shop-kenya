import { auth } from "@/lib/auth";
import SellerDashboard from "./_main";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export default async function SellerDashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });
  
  const currentUser = session?.user;
  const currentUserId = currentUser?.id;

  // Debug logging
  console.log("Seller page - User data:", {
    id: currentUserId,
    role: currentUser?.role,
    sellerStatus: currentUser?.sellerStatus,
    email: currentUser?.email,
  });

  if (!currentUserId) redirect("/login?next=/seller");

  // Check if user is actually a seller
  if (currentUser.role !== "SELLER") {
    redirect("/become-seller");
  }

  if (currentUser.sellerStatus !== "APPROVED") {
    if (!currentUser.sellerStatus || currentUser.sellerStatus === null) {
      redirect("/become-seller");
    }

    const getStatusConfig = (status: string) => {
      switch (status) {
        case "PENDING":
          return {
            title: "Seller Account Under Review",
            message:
              "Thank you for your patience while we review your seller account. We appreciate your understanding and will notify you as soon as your account is approved. Once approved, you will be able to start selling products on our platform.",
            iconBg: "bg-yellow-100 dark:bg-yellow-900",
            iconColor: "text-yellow-600 dark:text-yellow-300",
            icon: (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v2m0 4h.01M21 12A9 9 0 1 1 3 12a9 9 0 0 1 18 0Z"
                />
              </svg>
            ),
          };
        case "REJECTED":
          return {
            title: "Seller Application Rejected",
            message:
              "Unfortunately, your seller application has been rejected. Please review our seller guidelines and consider reapplying in the future.",
            iconBg: "bg-red-100 dark:bg-red-900",
            iconColor: "text-red-600 dark:text-red-300",
            icon: (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ),
          };
        case "SUSPENDED":
          return {
            title: "Seller Account Suspended",
            message:
              "Your seller account has been temporarily suspended. Please contact our support team for more information on how to resolve this issue.",
            iconBg: "bg-red-100 dark:bg-red-900",
            iconColor: "text-red-600 dark:text-red-300",
            icon: (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728L5.636 5.636m12.728 12.728L18.364 5.636M5.636 18.364l12.728-12.728"
                />
              </svg>
            ),
          };
        default:
          return {
            title: "Seller Account Status",
            message:
              "Your seller account status needs attention. Please contact support for assistance.",
            iconBg: "bg-gray-100 dark:bg-gray-900",
            iconColor: "text-gray-600 dark:text-gray-300",
            icon: (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            ),
          };
      }
    };

    const config = getStatusConfig(currentUser.sellerStatus);

    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-center gap-4 p-8 border rounded-lg shadow bg-background">
            <div
              className={`flex items-center justify-center w-12 h-12 rounded-full ${config.iconBg} mb-2`}
            >
              <div className={config.iconColor}>{config.icon}</div>
            </div>
            <h1 className="text-2xl font-bold text-center">{config.title}</h1>
            <p className="text-muted-foreground text-center">
              {config.message}
            </p>
            <div className="mt-2 text-sm text-muted-foreground">
              Status:{" "}
              <span className="font-semibold">{currentUser.sellerStatus}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return <SellerDashboard />;
}
