import { MetadataRoute } from 'next';

import { prisma } from '@/lib/prisma';



export default async function sitemap(): Promise<MetadataRoute.Sitemap> {

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.vendachain.com';



  try {

    // Get all products

    const products = await prisma.product.findMany({

      select: {

        id: true,

      },

    });



    // Get all categories

    const categories = await prisma.productCategory.findMany({

      select: {

        id: true,

        name: true,

      },

    });



    // Static pages

    const staticPages: MetadataRoute.Sitemap = [

      {

        url: baseUrl,

        lastModified: new Date(),

        changeFrequency: 'daily',

        priority: 1,

      },

      {

        url: `${baseUrl}/products`,

        lastModified: new Date(),

        changeFrequency: 'daily',

        priority: 0.9,

      },

      {

        url: `${baseUrl}/contact`,

        lastModified: new Date(),

        changeFrequency: 'monthly',

        priority: 0.8,

      },

      {

        url: `${baseUrl}/about`,

        lastModified: new Date(),

        changeFrequency: 'monthly',

        priority: 0.8,

      },

      {

        url: `${baseUrl}/become-seller`,

        lastModified: new Date(),

        changeFrequency: 'monthly',

        priority: 0.7,

      },

      {

        url: `${baseUrl}/become-delivery-person`,

        lastModified: new Date(),

        changeFrequency: 'monthly',

        priority: 0.7,

      },

      {

        url: `${baseUrl}/request-deal`,

        lastModified: new Date(),

        changeFrequency: 'weekly',

        priority: 0.7,

      },

      {

        url: `${baseUrl}/privacy-policy`,

        lastModified: new Date(),

        changeFrequency: 'yearly',

        priority: 0.5,

      },

      {

        url: `${baseUrl}/terms-of-service`,

        lastModified: new Date(),

        changeFrequency: 'yearly',

        priority: 0.5,

      },

    ];



    // Product pages

    const productPages: MetadataRoute.Sitemap = products.map((product) => ({

      url: `${baseUrl}/product/${product.id}`,

      lastModified: new Date(),

      changeFrequency: 'weekly',

      priority: 0.9,

    }));



    return [...staticPages, ...productPages];

  } catch (error) {

    console.error('Error generating sitemap:', error);

    // Return at least the homepage if there's an error

    return [

      {

        url: baseUrl,

        lastModified: new Date(),

        changeFrequency: 'daily',

        priority: 1,

      },

    ];

  }

}

