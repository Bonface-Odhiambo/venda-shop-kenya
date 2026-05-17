// // Load environment variables from .env file manually
// const fs = require('fs');
// const path = require('path');

// try {
//   const envPath = path.join(__dirname, '..', '.env');
//   const envContent = fs.readFileSync(envPath, 'utf8');
//   envContent.split('\n').forEach(line => {
//     const trimmed = line.trim();
//     if (trimmed && !trimmed.startsWith('#')) {
//       const [key, ...valueParts] = trimmed.split('=');
//       if (key && valueParts.length > 0) {
//         const value = valueParts.join('=').replace(/^["']|["']$/g, '');
//         process.env[key.trim()] = value.trim();
//       }
//     }
//   });
// } catch (error) {
//   console.error('Could not load .env file:', error.message);
// }

// const { PrismaClient } = require('@prisma/client');

// const prisma = new PrismaClient();

// async function main() {
//   console.log('🌱 Starting seed...');

//   // Create categories
//   const categories = await Promise.all([
//     prisma.productCategory.upsert({
//       where: { id: 'electronics' },
//       update: {},
//       create: {
//         id: 'electronics',
//         name: 'Electronics',
//         description: 'Latest gadgets and electronic devices',
//       },
//     }),
//     prisma.productCategory.upsert({
//       where: { id: 'fashion' },
//       update: {},
//       create: {
//         id: 'fashion',
//         name: 'Fashion',
//         description: 'Trendy clothing and accessories',
//       },
//     }),
//     prisma.productCategory.upsert({
//       where: { id: 'home' },
//       update: {},
//       create: {
//         id: 'home',
//         name: 'Home & Living',
//         description: 'Home decor and essentials',
//       },
//     }),
//     prisma.productCategory.upsert({
//       where: { id: 'sports' },
//       update: {},
//       create: {
//         id: 'sports',
//         name: 'Sports & Outdoors',
//         description: 'Sports equipment and outdoor gear',
//       },
//     }),
//     prisma.productCategory.upsert({
//       where: { id: 'books' },
//       update: {},
//       create: {
//         id: 'books',
//         name: 'Books',
//         description: 'Books and educational materials',
//       },
//     }),
//   ]);

//   console.log('✅ Categories created');

//   // Create a demo seller user
//   const seller = await prisma.user.upsert({
//     where: { email: 'seller@demo.com' },
//     update: {},
//     create: {
//       id: 'demo-seller-001',
//       name: 'Demo Seller',
//       email: 'seller@demo.com',
//       emailVerified: true,
//       role: 'SELLER',
//       storeName: 'Premium Store',
//       createdAt: new Date(),
//       updatedAt: new Date(),
//       sellerStatus: 'APPROVED',
//     },
//   });

//   console.log('✅ Demo seller created');

//   // Sample products data
//   const sampleProducts = [
//     {
//       id: 'prod-001',
//       name: 'Wireless Bluetooth Headphones',
//       slug: 'wireless-bluetooth-headphones',
//       description: 'Premium noise-cancelling wireless headphones with 30-hour battery life. Crystal clear sound quality and comfortable design for all-day wear.',
//       price: 8999,
//       moq: 10,
//       categoryId: 'electronics',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800',
//           name: 'headphones-main.jpg',
//           sizeBytes: 245000,
//         },
//       ],
//     },
//     {
//       id: 'prod-002',
//       name: 'Smart Watch Pro',
//       slug: 'smart-watch-pro',
//       description: 'Advanced fitness tracking, heart rate monitoring, and smartphone notifications. Water-resistant with 7-day battery life.',
//       price: 15999,
//       moq: 5,
//       categoryId: 'electronics',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800',
//           name: 'smartwatch-main.jpg',
//           sizeBytes: 198000,
//         },
//       ],
//     },
//     {
//       id: 'prod-003',
//       name: 'Classic Denim Jacket',
//       slug: 'classic-denim-jacket',
//       description: 'Timeless denim jacket with a modern fit. Made from premium quality denim fabric. Perfect for casual and semi-formal occasions.',
//       price: 4500,
//       moq: 20,
//       categoryId: 'fashion',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800',
//           name: 'jacket-main.jpg',
//           sizeBytes: 312000,
//         },
//       ],
//     },
//     {
//       id: 'prod-004',
//       name: 'Running Shoes Elite',
//       slug: 'running-shoes-elite',
//       description: 'Professional running shoes with advanced cushioning technology. Lightweight and breathable design for maximum performance.',
//       price: 7200,
//       moq: 12,
//       categoryId: 'sports',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
//           name: 'shoes-main.jpg',
//           sizeBytes: 267000,
//         },
//       ],
//     },
//     {
//       id: 'prod-005',
//       name: 'Minimalist Backpack',
//       slug: 'minimalist-backpack',
//       description: 'Sleek and functional backpack with laptop compartment. Water-resistant material with multiple pockets for organization.',
//       price: 3800,
//       moq: 15,
//       categoryId: 'fashion',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800',
//           name: 'backpack-main.jpg',
//           sizeBytes: 189000,
//         },
//       ],
//     },
//     {
//       id: 'prod-006',
//       name: 'Ceramic Coffee Mug Set',
//       slug: 'ceramic-coffee-mug-set',
//       description: 'Set of 4 handcrafted ceramic mugs. Microwave and dishwasher safe. Perfect for coffee, tea, or hot chocolate.',
//       price: 2100,
//       moq: 25,
//       categoryId: 'home',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800',
//           name: 'mugs-main.jpg',
//           sizeBytes: 156000,
//         },
//       ],
//     },
//     {
//       id: 'prod-007',
//       name: 'Yoga Mat Premium',
//       slug: 'yoga-mat-premium',
//       description: 'Extra thick yoga mat with non-slip surface. Eco-friendly material with carrying strap included. Perfect for yoga and pilates.',
//       price: 2800,
//       moq: 30,
//       categoryId: 'sports',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=800',
//           name: 'yogamat-main.jpg',
//           sizeBytes: 178000,
//         },
//       ],
//     },
//     {
//       id: 'prod-008',
//       name: 'LED Desk Lamp',
//       slug: 'led-desk-lamp',
//       description: 'Adjustable LED desk lamp with touch controls. Multiple brightness levels and color temperatures. USB charging port included.',
//       price: 3200,
//       moq: 18,
//       categoryId: 'home',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800',
//           name: 'lamp-main.jpg',
//           sizeBytes: 145000,
//         },
//       ],
//     },
//     {
//       id: 'prod-009',
//       name: 'Portable Bluetooth Speaker',
//       slug: 'portable-bluetooth-speaker',
//       description: '360-degree sound with deep bass. Waterproof design with 12-hour battery life. Perfect for outdoor adventures.',
//       price: 5500,
//       moq: 8,
//       categoryId: 'electronics',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800',
//           name: 'speaker-main.jpg',
//           sizeBytes: 234000,
//         },
//       ],
//     },
//     {
//       id: 'prod-010',
//       name: 'Bestseller Novel Collection',
//       slug: 'bestseller-novel-collection',
//       description: 'Collection of 3 award-winning novels. Perfect for book lovers. Paperback editions with beautiful cover designs.',
//       price: 1800,
//       moq: 50,
//       categoryId: 'books',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800',
//           name: 'books-main.jpg',
//           sizeBytes: 167000,
//         },
//       ],
//     },
//     {
//       id: 'prod-011',
//       name: 'Stainless Steel Water Bottle',
//       slug: 'stainless-steel-water-bottle',
//       description: 'Insulated water bottle keeps drinks cold for 24 hours or hot for 12 hours. Leak-proof design with wide mouth opening.',
//       price: 1500,
//       moq: 40,
//       categoryId: 'sports',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800',
//           name: 'bottle-main.jpg',
//           sizeBytes: 123000,
//         },
//       ],
//     },
//     {
//       id: 'prod-012',
//       name: 'Wireless Gaming Mouse',
//       slug: 'wireless-gaming-mouse',
//       description: 'High-precision gaming mouse with customizable RGB lighting. 16000 DPI sensor and programmable buttons.',
//       price: 4200,
//       moq: 12,
//       categoryId: 'electronics',
//       images: [
//         {
//           url: 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=800',
//           name: 'mouse-main.jpg',
//           sizeBytes: 189000,
//         },
//       ],
//     },
//   ];

//   // Create products with images
//   for (const productData of sampleProducts) {
//     const { images, ...product } = productData;
    
//     await prisma.product.upsert({
//       where: { id: product.id },
//       update: {
//         ...product,
//         sellerId: seller.id,
//       },
//       create: {
//         ...product,
//         sellerId: seller.id,
//         images: {
//           create: images,
//         },
//       },
//     });
//   }

//   console.log('✅ Sample products created');
//   console.log(`📦 Created ${sampleProducts.length} products across ${categories.length} categories`);
// }

// main()
//   .catch((e) => {
//     console.error('❌ Seed failed:', e);
//     process.exit(1);
//   })
//   .finally(async () => {
//     await prisma.$disconnect();
//   });
