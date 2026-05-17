import { prisma } from "./prisma";

/**
 * Get top-rated products with their average ratings and review counts
 */
export async function getTopRatedProducts(options: {
  limit?: number;
  minReviews?: number;
  categoryId?: string;
}) {
  const { limit = 10, minReviews = 1, categoryId } = options;

  // Get products with reviews
  const products = await prisma.product.findMany({
    where: {
      productReviews: {
        some: {}, // Has at least one review
      },
      ...(categoryId ? { categoryId } : {}),
    },
    include: {
      productReviews: {
        select: {
          rating: true,
        },
      },
      images: {
        take: 1,
        select: {
          url: true,
        },
      },
    },
  });

  // Calculate average ratings and filter by minimum reviews
  const productsWithRatings = products
    .map((product) => {
      const reviewCount = product.productReviews.length;
      const avgRating =
        product.productReviews.reduce((sum, review) => sum + review.rating, 0) /
        reviewCount;

      return {
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.images[0]?.url,
        url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://vendachain.com'}/product/${product.id}`,
        avgRating,
        reviewCount,
      };
    })
    .filter((product) => product.reviewCount >= minReviews)
    .sort((a, b) => {
      // Sort by average rating first, then by review count
      if (b.avgRating !== a.avgRating) {
        return b.avgRating - a.avgRating;
      }
      return b.reviewCount - a.reviewCount;
    })
    .slice(0, limit);

  return productsWithRatings;
}

/**
 * Get recently reviewed products (products that received reviews recently)
 */
export async function getRecentlyReviewedProducts(options: {
  limit?: number;
  daysAgo?: number;
}) {
  const { limit = 10, daysAgo = 7 } = options;

  const dateThreshold = new Date();
  dateThreshold.setDate(dateThreshold.getDate() - daysAgo);

  const recentReviews = await prisma.productReview.findMany({
    where: {
      createdAt: {
        gte: dateThreshold,
      },
    },
    include: {
      product: {
        include: {
          images: {
            take: 1,
            select: {
              url: true,
            },
          },
          productReviews: {
            select: {
              rating: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  // Group by product and calculate ratings
  const productMap = new Map();

  for (const review of recentReviews) {
    if (!productMap.has(review.product.id)) {
      const avgRating =
        review.product.productReviews.reduce((sum, r) => sum + r.rating, 0) /
        review.product.productReviews.length;

      productMap.set(review.product.id, {
        id: review.product.id,
        name: review.product.name,
        price: review.product.price,
        image: review.product.images[0]?.url,
        url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://vendachain.com'}/product/${review.product.id}`,
        avgRating,
        reviewCount: review.product.productReviews.length,
      });
    }
  }

  return Array.from(productMap.values()).slice(0, limit);
}
