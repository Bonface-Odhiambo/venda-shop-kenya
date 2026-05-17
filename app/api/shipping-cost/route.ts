import { calculateShippingCost } from "@/lib/shipping-calculator";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { items } = body;

    if (!Array.isArray(items)) {
      return NextResponse.json(
        { error: "Items must be an array" },
        { status: 400 }
      );
    }

    // Calculate shipping cost based on items
    const shippingCost = await calculateShippingCost(items);

    return NextResponse.json({
      shippingCost,
      currency: "KSh",
    });
  } catch (error) {
    console.error("Error calculating shipping cost:", error);
    return NextResponse.json(
      { error: "Failed to calculate shipping cost" },
      { status: 500 }
    );
  }
}
