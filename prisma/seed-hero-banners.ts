import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const heroBanners = [
  {
    title: "Premium Electronics",
    subtitle: "Latest smartphones, laptops & accessories",
    badge: "HOT DEAL",
    price: "Up to 35% OFF",
    category: "Electronics",
    bgColor: "from-primary to-green-600",
    imageUrl: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&q=80",
    linkUrl: "/products?category=electronics",
    isActive: true,
    displayOrder: 0,
  },
  {
    title: "Fashion & Apparel",
    subtitle: "Trendy clothing for men, women & kids",
    badge: "TRENDING",
    price: "Starting at KSh 500",
    category: "Fashion",
    bgColor: "from-green-600 to-emerald-600",
    imageUrl: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80",
    linkUrl: "/products?category=fashion",
    isActive: true,
    displayOrder: 1,
  },
  {
    title: "Home & Kitchen",
    subtitle: "Quality appliances & home essentials",
    badge: "BEST SELLER",
    price: "Wholesale Prices",
    category: "Home",
    bgColor: "from-emerald-600 to-green-700",
    imageUrl: "https://images.unsplash.com/photo-1556911220-bff31c812dba?w=600&q=80",
    linkUrl: "/products?category=home",
    isActive: true,
    displayOrder: 2,
  },
  {
    title: "Beauty & Personal Care",
    subtitle: "Premium skincare, makeup & fragrances",
    badge: "NEW ARRIVALS",
    price: "Up to 40% OFF",
    category: "Beauty",
    bgColor: "from-pink-500 to-rose-600",
    imageUrl: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80",
    linkUrl: "/products?category=beauty",
    isActive: true,
    displayOrder: 3,
  },
  {
    title: "Sports & Fitness",
    subtitle: "Workout gear, equipment & activewear",
    badge: "FITNESS SALE",
    price: "Save up to 30%",
    category: "Sports",
    bgColor: "from-blue-600 to-cyan-600",
    imageUrl: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&q=80",
    linkUrl: "/products?category=sports",
    isActive: true,
    displayOrder: 4,
  },
  {
    title: "Baby & Kids",
    subtitle: "Everything for your little ones",
    badge: "FAMILY DEALS",
    price: "Special Offers",
    category: "Kids",
    bgColor: "from-yellow-500 to-orange-500",
    imageUrl: "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=600&q=80",
    linkUrl: "/products?category=kids",
    isActive: true,
    displayOrder: 5,
  },
  {
    title: "Books & Stationery",
    subtitle: "Educational materials & office supplies",
    badge: "BACK TO SCHOOL",
    price: "From KSh 200",
    category: "Books",
    bgColor: "from-indigo-600 to-purple-600",
    imageUrl: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=600&q=80",
    linkUrl: "/products?category=books",
    isActive: true,
    displayOrder: 6,
  },
  {
    title: "Automotive Accessories",
    subtitle: "Car parts, tools & maintenance supplies",
    badge: "DRIVE SAFE",
    price: "Quality Guaranteed",
    category: "Automotive",
    bgColor: "from-gray-700 to-slate-800",
    imageUrl: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=600&q=80",
    linkUrl: "/products?category=automotive",
    isActive: true,
    displayOrder: 7,
  },
];

async function seedHeroBanners() {
  console.log('Seeding hero banners...');

  try {
    // Check if banners already exist
    const existingBanners = await prisma.heroBanner.count();
    
    if (existingBanners > 0) {
      console.log(`Found ${existingBanners} existing banners. Skipping seed.`);
      console.log('To reseed, delete existing banners first.');
      return;
    }

    // Create all banners
    for (const banner of heroBanners) {
      await prisma.heroBanner.create({
        data: banner,
      });
      console.log(`✓ Created banner: ${banner.title}`);
    }

    console.log(`\n✅ Successfully seeded ${heroBanners.length} hero banners!`);
  } catch (error) {
    console.error('Error seeding hero banners:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedHeroBanners();
