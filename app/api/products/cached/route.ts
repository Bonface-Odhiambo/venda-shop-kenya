import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCached, CacheKeys, CacheTTL } from '@/lib/cache';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const categoryId = searchParams.get('categoryId');
    const search = searchParams.get('search');

    // Build cache key based on filters
    const filters = `${categoryId || 'all'}_${search || 'all'}`;
    const cacheKey = CacheKeys.products(page, limit, filters);

    const result = await getCached(
      cacheKey,
      async () => {
        const skip = (page - 1) * limit;

        // Build where clause
        const where: any = {};
        
        if (categoryId) {
          where.categoryId = categoryId;
        }

        if (search) {
          where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
          ];
        }

        const [products, total] = await Promise.all([
          prisma.product.findMany({
            where,
            skip,
            take: limit,
            orderBy: {
              name: 'asc',
            },
            include: {
              images: {
                take: 1,
                orderBy: {
                  uploadedAt: 'asc',
                },
              },
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
              seller: {
                select: {
                  id: true,
                  name: true,
                  storeName: true,
                },
              },
            },
          }),
          prisma.product.count({ where }),
        ]);

        return {
          products,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        };
      },
      { ttl: CacheTTL.MEDIUM } // Cache for 5 minutes
    );

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
