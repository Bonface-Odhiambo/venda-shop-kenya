import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCached, CacheKeys, CacheTTL } from '@/lib/cache';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Search and filter parameters
    const query = searchParams.get('q') || '';
    const categoryId = searchParams.get('category');
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const inStock = searchParams.get('inStock');
    const sortBy = searchParams.get('sort') || 'name_asc';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    // Build cache key
    const cacheKey = CacheKeys.productSearch(
      query,
      categoryId || '',
      minPrice || '',
      maxPrice || '',
      inStock || '',
      sortBy,
      page
    );

    // Try to get from cache
    const cached = await getCached(
      cacheKey,
      async () => {
        // Build where clause
        const where: any = {};

        // Text search
        if (query) {
          where.OR = [
            { name: { contains: query, mode: 'insensitive' } },
            { description: { contains: query, mode: 'insensitive' } },
          ];
        }

        // Category filter
        if (categoryId) {
          where.categoryId = categoryId;
        }

        // Price range filter
        if (minPrice || maxPrice) {
          where.price = {};
          if (minPrice) where.price.gte = parseFloat(minPrice);
          if (maxPrice) where.price.lte = parseFloat(maxPrice);
        }

        // Stock filter
        if (inStock === 'true') {
          where.trackInventory = true;
          where.stockStatus = {
            in: ['IN_STOCK', 'LOW_STOCK'],
          };
        }

        // Build orderBy clause
        let orderBy: any = {};
        switch (sortBy) {
          case 'price_asc':
            orderBy = { price: 'asc' };
            break;
          case 'price_desc':
            orderBy = { price: 'desc' };
            break;
          case 'name_asc':
            orderBy = { name: 'asc' };
            break;
          case 'name_desc':
            orderBy = { name: 'desc' };
            break;
          case 'newest':
            orderBy = { id: 'desc' }; // Using id as proxy for creation time
            break;
          default:
            orderBy = { name: 'asc' };
        }

        // Execute query
        const [products, total] = await Promise.all([
          prisma.product.findMany({
            where,
            skip,
            take: limit,
            orderBy,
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
            hasMore: skip + products.length < total,
          },
        };
      },
      { ttl: CacheTTL.MEDIUM }
    );

    return NextResponse.json(cached);
  } catch (error) {
    console.error('Error searching products:', error);
    return NextResponse.json(
      { error: 'Failed to search products' },
      { status: 500 }
    );
  }
}
