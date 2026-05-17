import { NextResponse } from "next/server";
import { generatePayouts, getLastPayoutPeriodEnd, getNextPayoutPeriod } from "@/lib/payout-service";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";

export async function POST() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get the last payout period end date
    const lastPeriodEnd = await getLastPayoutPeriodEnd();

    // Calculate next payout period
    const { start, end } = getNextPayoutPeriod(lastPeriodEnd);

    // Generate payouts for the period
    const payouts = await generatePayouts(start, end);

    return NextResponse.json({
      success: true,
      count: payouts.length,
      period: {
        start: start.toISOString(),
        end: end.toISOString(),
      },
    });
  } catch (error) {
    console.error("Error generating payouts:", error);
    return NextResponse.json(
      { error: "Failed to generate payouts" },
      { status: 500 }
    );
  }
}
