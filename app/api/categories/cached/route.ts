import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCached, CacheKeys, CacheTTL } from '@/lib/cache';

export async function GET() {
  try {
    const categories = await getCached(
      CacheKeys.categories(),
      async () => {
        return await prisma.productCategory.findMany({
          orderBy: {
            name: 'asc',
          },
          select: {
            id: true,
            name: true,
            description: true,
            _count: {
              select: {
                products: true,
              },
            },
          },
        });
      },
      { ttl: CacheTTL.LONG } // Cache for 1 hour
    );

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}
