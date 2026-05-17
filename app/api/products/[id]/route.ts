import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { uploadFileToS3 } from "@/lib/upload-file";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { S3 } from "@/lib/s3-client";
import { env } from "@/env";

async function deleteFileFromS3(url: string) {
  try {
    // Extract the key from the URL
    const urlParts = url.split("/");
    const key = urlParts[urlParts.length - 1];

    const command = new DeleteObjectCommand({
      Bucket: env.S3_UPLOADS_BUCKET,
      Key: key,
    });

    await S3.send(command);
  } catch (error) {
    console.error("Failed to delete file from S3:", error);
    throw error;
  }
}

const updateProductSchema = z.object({
  name: z.string().min(1, "Product name is required"),
  description: z.string().min(1, "Product description is required"),
  price: z.string().transform((val) => {
    const price = parseFloat(val);
    if (isNaN(price) || price <= 0) {
      throw new Error("Invalid price");
    }
    return price;
  }),
  categoryId: z.string().min(1, "Category is required"),
  existingImages: z.string().transform((val) => {
    try {
      return JSON.parse(val) as Array<{
        id: string;
        url: string;
        name: string;
      }>;
    } catch {
      return [];
    }
  }),
  newImages: z.array(
    z.object({
      url: z.string().url("Invalid image URL"),
      name: z.string(),
      size: z.number().positive("Image size must be positive"),
    })
  ).optional().default([]),
});

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Try to get from cache first
    const { getCache, setCache, CacheKeys, CacheTTL } = await import("@/lib/cache");
    const cacheKey = CacheKeys.product(id);
    const cached = await getCache(cacheKey);
    if (cached) {
      return NextResponse.json(cached);
    }

    const product = await prisma.product.findUnique({
      where: { slug: id }, // Assuming id is actually the slug
      include: {
        images: {
          select: {
            id: true,
            url: true,
            name: true,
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
            email: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Cache the product for future requests
    await setCache(cacheKey, product, CacheTTL.MEDIUM);

    return NextResponse.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    return NextResponse.json(
      { error: "Failed to fetch product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const headersList = await headers();
    const session = await auth.api.getSession({
      headers: headersList,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Check if product exists and user owns it
    const existingProduct = await prisma.product.findUnique({
      where: { slug: id },
      include: { images: true },
    });

    if (!existingProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (existingProduct.sellerId !== session.user.id) {
      return NextResponse.json(
        { error: "You can only delete your own products" },
        { status: 403 }
      );
    }

    // Start a transaction to delete product and associated images
    await prisma.$transaction(async (tx) => {
      // Delete images from S3 and database
      for (const image of existingProduct.images) {
        try {
          await deleteFileFromS3(image.url);
        } catch (error) {
          console.error("Failed to delete image from S3:", error);
          // Continue with database deletion even if S3 deletion fails
        }
        await tx.file.delete({
          where: { id: image.id },
        });
      }

      // Delete the product
      await tx.product.delete({
        where: { id: existingProduct.id },
      });
    });

    // Revalidate relevant paths
    revalidatePath("/seller");
    revalidatePath("/products");

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to delete product",
      },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const headersList = await headers();
    const session = await auth.api.getSession({
      headers: headersList,
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Authentication required" },
        { status: 401 }
      );
    }

    const { id } = await params;

    // Check if product exists and user owns it
    const existingProduct = await prisma.product.findUnique({
      where: { slug: id }, // Use slug instead of id
      include: { images: true },
    });

    if (!existingProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    if (existingProduct.sellerId !== session.user.id) {
      return NextResponse.json(
        { error: "You can only edit your own products" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = updateProductSchema.parse(body);

    // Handle image updates
    const imagesToKeep = validatedData.existingImages;
    const imagesToDelete = existingProduct.images.filter(
      (img) => !imagesToKeep.some((keepImg) => keepImg.id === img.id)
    );

    // Start a transaction for database operations only
    const result = await prisma.$transaction(async (tx) => {
      // Delete removed images from S3 and database
      for (const imageToDelete of imagesToDelete) {
        try {
          await deleteFileFromS3(imageToDelete.url);
        } catch (error) {
          console.error("Failed to delete image from S3:", error);
          // Continue with database deletion even if S3 deletion fails
        }
        await tx.file.delete({
          where: { id: imageToDelete.id },
        });
      }

      // Create database records for uploaded images
      const fileRecords = [];
      for (const newImage of validatedData.newImages) {
        const fileRecord = await tx.file.create({
          data: {
            url: newImage.url,
            name: newImage.name,
            title: newImage.name,
            sizeBytes: newImage.size,
            productId: existingProduct.id, // Use existingProduct.id instead of id
          },
        });
        fileRecords.push(fileRecord);
      }

      // Update the product
      const updatedProduct = await tx.product.update({
        where: { id: existingProduct.id }, // Use existingProduct.id instead of id
        data: {
          name: validatedData.name,
          description: validatedData.description,
          price: validatedData.price,
          categoryId: validatedData.categoryId,
        },
        include: {
          images: true,
          category: true,
          seller: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return updatedProduct;
    });

    // Revalidate relevant paths
    revalidatePath(`/products/${result.slug}`);
    revalidatePath(`/products/${result.slug}/edit`);
    revalidatePath("/products");

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error updating product:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to update product",
      },
      { status: 500 }
    );
  }
}
