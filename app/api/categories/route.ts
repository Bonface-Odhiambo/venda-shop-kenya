import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCache, setCache, CacheKeys, CacheTTL } from "@/lib/cache";

export async function GET() {
  try {
    // Try to get from cache first
    const cached = await getCache(CacheKeys.categories());
    if (cached) {
      return NextResponse.json(cached);
    }

    // If not in cache, fetch from database
    const categories = await prisma.productCategory.findMany({
      select: {
        id: true,
        name: true,
        description: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    // Store in cache for future requests
    await setCache(CacheKeys.categories(), categories, CacheTTL.LONG);

    return NextResponse.json(categories);
  } catch (error) {
    console.error("Failed to fetch categories:", error);
    return NextResponse.json(
      { error: "Failed to fetch categories" },
      { status: 500 }
    );
  }
}