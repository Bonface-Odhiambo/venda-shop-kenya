import { NextRequest, NextResponse } from "next/server";
import { markPayoutCompleted } from "@/lib/payout-service";
import { auth } from "@/lib/auth-server";
import { headers } from "next/headers";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { notes } = body;

    const payout = await markPayoutCompleted(id, session.user.id, notes);

    return NextResponse.json({ success: true, payout });
  } catch (error) {
    console.error("Error completing payout:", error);
    return NextResponse.json(
      { error: "Failed to complete payout" },
      { status: 500 }
    );
  }
}
