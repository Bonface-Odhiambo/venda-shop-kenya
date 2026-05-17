import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import ProductDetailClient from "./_client";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { Metadata } from "next";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  
  const product = await prisma.product.findUnique({
    where: { id },
    select: {
      name: true,
      description: true,
      price: true,
      images: { take: 1 },
      category: {
        select: {
          name: true,
        },
      },
    },
  });

  if (!product) {
    return {
      title: "Product Not Found | Venda Shop",
      description: "The product you are looking for could not be found.",
    };
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://www.vendachain.com";
  const productUrl = `${baseUrl}/product/${id}`;
  const description = product.description?.slice(0, 155) || `Buy ${product.name} at wholesale prices from Venda Shop Kenya. ${product.category?.name || 'Quality products'} available with bulk discounts.`;

  return {
    title: `${product.name} - Buy Wholesale | Venda Shop`,
    description,
    keywords: [
      product.name,
      `${product.name} wholesale`,
      `buy ${product.name} Kenya`,
      product.category?.name || "",
      "wholesale Kenya",
      "bulk buying",
    ],
    alternates: {
      canonical: productUrl,
    },
    openGraph: {
      title: product.name,
      description,
      url: productUrl,
      siteName: "Venda Shop",
      images: product.images[0]?.url ? [
        {
          url: product.images[0].url,
          width: 800,
          height: 600,
          alt: product.name,
        }
      ] : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description,
      images: product.images[0]?.url ? [product.images[0].url] : [],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: true,
      category: true,
      seller: {
        select: {
          id: true,
          name: true,
          storeName: true,
          email: true,
        },
      },
      productReviews: {
        include: {
          user: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!product) {
    notFound();
  }

  // Get current user session
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Check if user has purchased this product
  let hasPurchased = false;
  let orderItemId: string | null = null;
  let hasReviewed = false;

  if (session?.user) {
    const userOrders = await prisma.orderItem.findMany({
      where: {
        productId: product.id,
        order: {
          userId: session.user.id,
          status: "COMPLETED",
        },
      },
      include: {
        productReview: true,
      },
    });

    hasPurchased = userOrders.length > 0;
    
    // Find an order item without a review
    const unreviewed = userOrders.find(item => !item.productReview);
    if (unreviewed) {
      orderItemId = unreviewed.id;
    }
    
    hasReviewed = userOrders.some(item => item.productReview);
  }

  // Calculate average rating
  const avgRating = product.productReviews.length > 0
    ? product.productReviews.reduce((sum, review) => sum + review.rating, 0) / product.productReviews.length
    : 0;

  return (
    <ProductDetailClient
      product={product}
      avgRating={avgRating}
      reviewCount={product.productReviews.length}
      hasPurchased={hasPurchased}
      hasReviewed={hasReviewed}
      orderItemId={orderItemId}
      currentUserId={session?.user?.id}
    />
  );
}
