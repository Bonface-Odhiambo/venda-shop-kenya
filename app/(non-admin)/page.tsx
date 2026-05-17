import type { Metadata } from "next";
import ProductsComponent from "./_client";
import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

export const metadata: Metadata = {
  title: "Shop Wholesale Products - Venda Shop Kenya | Shop Now",
  description: "Shop wholesale products at unbeatable prices. Browse thousands of electronics, fashion, home goods, and more. Fast 30-min delivery across Kenya. Buy in bulk and save up to 50%. Shop now!",
  keywords: [
    "shop wholesale Kenya",
    "shop now Kenya",
    "wholesale products Kenya",
    "buy in bulk Kenya",
    "wholesale electronics",
    "wholesale fashion",
    "cheap products Kenya",
    "bulk discounts",
    "online wholesale",
    "Nairobi wholesale",
    "shop online Kenya",
    "buy wholesale online",
  ],
  openGraph: {
    title: "Shop Wholesale Products - Venda Shop Kenya | Shop Now",
    description: "Shop thousands of wholesale products at unbeatable prices. Fast delivery across Kenya. Shop now and save up to 50%!",
    type: "website",
  },
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Cache global settings for 1 hour
const getGlobalSettings = unstable_cache(
  async () => {
    return await prisma.globalSettings.findFirst({
      select: {
        minOrderAmountWholeSale: true,
        commissionPercentage: true,
      },
    });
  },
  ["global-settings"],
  { revalidate: 3600, tags: ["settings"] }
);

// Cache categories for 30 minutes
const getCategories = unstable_cache(
  async () => {
    return await prisma.productCategory.findMany({
      select: {
        id: true,
        name: true,
        description: true,
      },
      orderBy: { name: "asc" },
    });
  },
  ["product-categories"],
  { revalidate: 1800, tags: ["categories"] }
);

export const revalidate = 300; // Revalidate page every 5 minutes

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const products_search_query_raw = (await searchParams)?.products_search;

  const products_search_query = (
    Array.isArray(products_search_query_raw)
      ? products_search_query_raw
      : [products_search_query_raw]
  ).filter(Boolean) as string[];

  const searchTerms = Array.isArray(products_search_query)
    ? products_search_query
    : [products_search_query];

  const orFilters = searchTerms.flatMap((term) => [
    { name: { contains: term, mode: "insensitive" as const } },
    { description: { contains: term, mode: "insensitive" as const } },
    { category: { name: { contains: term, mode: "insensitive" as const } } },
  ]);

  // Parallel data fetching for better performance
  const [products, moqData, categories] = await Promise.all([
    prisma.product.findMany({
      include: {
        images: true,
        category: true,
      },
      where: orFilters.length > 0 ? { OR: orFilters } : undefined,
      take: 100, // Limit initial products load
    }),
    getGlobalSettings(),
    getCategories(),
  ]);

  const moq = moqData || {
    minOrderAmountWholeSale: 5000 * 1.07,
    commissionPercentage: 7.0,
  };

  return (
    <div>
      <ProductsComponent
        minOrderAmountWholeSale={moq.minOrderAmountWholeSale}
        commissionPercentage={moq.commissionPercentage}
        categories={categories}
        products={products}
      />
    </div>
  );
}
