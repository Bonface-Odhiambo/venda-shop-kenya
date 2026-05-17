import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getCache, setCache, CacheKeys, CacheTTL } from "@/lib/cache";

export async function GET() {
  try {
    // Try to get from cache first
    const cached = await getCache(CacheKeys.settings());
    if (cached) {
      return NextResponse.json(cached);
    }

    // Fetch delivery settings
    const deliverySettings = await prisma.deliverySettings.findFirst();
    
    // Fetch global settings
    const globalSettings = await prisma.globalSettings.findFirst();

    // Return combined settings
    const settings = {
      deliverySettings: deliverySettings || null,
      globalSettings: globalSettings || null,
      defaultTransportCost: globalSettings?.defaultTransportCost || 200,
    };

    // Store in cache (settings don't change often)
    await setCache(CacheKeys.settings(), settings, CacheTTL.LONG);

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Error fetching settings:", error);
    return NextResponse.json(
      { error: "Failed to fetch settings" },
      { status: 500 }
    );
  }
}
