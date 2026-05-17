import { NextRequest, NextResponse } from "next/server";
import { getPayouts } from "@/lib/payout-service";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";
import { PayoutStatus, PayoutRecipientType } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") as PayoutStatus | null;
    const type = searchParams.get("type") as PayoutRecipientType | null;

    const filters: any = {};
    if (status) filters.status = status;
    if (type) filters.recipientType = type;

    const payouts = await getPayouts(filters);

    // Calculate summary
    const pendingPayouts = payouts.filter((p) => p.status === "PENDING");
    const summary = {
      totalPending: pendingPayouts.length,
      totalAmount: pendingPayouts.reduce((sum, p) => sum + p.amount, 0),
      sellerCount: pendingPayouts.filter((p) => p.recipientType === "SELLER").length,
      deliveryPartnerCount: pendingPayouts.filter(
        (p) => p.recipientType === "DELIVERY_PERSON"
      ).length,
    };

    return NextResponse.json({ payouts, summary });
  } catch (error) {
    console.error("Error fetching payouts:", error);
    return NextResponse.json(
      { error: "Failed to fetch payouts" },
      { status: 500 }
    );
  }
}
