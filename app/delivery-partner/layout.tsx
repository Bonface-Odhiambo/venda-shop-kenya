import { redirect } from "next/navigation";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";

export const dynamic = 'force-dynamic';

async function checkAuth() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Redirect if not logged in
    if (!session) {
      redirect("/login");
    }

    // Redirect if not a delivery person
    if (session.user.role !== "DELIVERY_PERSON") {
      redirect("/");
    }

    // Redirect if not approved
    if (session.user.deliveryPersonStatus !== "APPROVED") {
      redirect("/");
    }

    return session;
  } catch (error) {
    console.error("Auth check error:", error);
    redirect("/login");
  }
}

export default async function DeliveryPartnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await checkAuth();

  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}
