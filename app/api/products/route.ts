import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";
import { uploadFileToS3 } from "@/lib/upload-file";
import { slugifyWithTimestamp } from "@/lib/slug";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { S3 } from "@/lib/s3-client";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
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

const createProductSchema = z.object({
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
  moq: z.number().int().positive("MOQ must be a positive integer").optional().default(1),
  images: z.array(
    z.object({
      url: z.string().min(1, "Image URL is required"),
      name: z.string(),
      size: z.number().positive("Image size must be positive"),
    })
  ).min(1, "At least one image is required"),
  weight: z.number().optional().nullable(),
  volume: z.number().optional().nullable(),
  isFragile: z.boolean().optional().default(false),
});

export async function POST(request: NextRequest) {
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

    // Check if user is approved seller
    if (session.user.sellerStatus !== "APPROVED") {
      return NextResponse.json(
        { error: "Only approved sellers can create products" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = createProductSchema.parse(body);

    // Generate slug
    const slug = slugifyWithTimestamp(validatedData.name);

    // Start a transaction for database operations only
    const result = await prisma.$transaction(async (tx) => {
      // Create the product
      const product = await tx.product.create({
        data: {
          id: crypto.randomUUID(),
          name: validatedData.name,
          slug,
          description: validatedData.description,
          price: validatedData.price,
          moq: validatedData.moq,
          categoryId: validatedData.categoryId,
          sellerId: session.user.id,
          weight: validatedData.weight,
          volume: validatedData.volume,
          isFragile: validatedData.isFragile,
        },
      });

      // Create file records for uploaded images
      console.log(`📸 Creating ${validatedData.images.length} image records for product ${product.id}`);
      for (const image of validatedData.images) {
        const fileRecord = await tx.file.create({
          data: {
            url: image.url,
            name: image.name,
            title: image.name,
            sizeBytes: image.size,
            productId: product.id,
            fileType: 'PRODUCT_IMAGE' as any,
            uploadedById: session.user.id,
          },
        });
        console.log(`✅ Created image record: ${fileRecord.id} with URL: ${fileRecord.url}`);
      }

      // Return product with images and category
      return await tx.product.findUnique({
        where: { id: product.id },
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
    });

    if (!result) {
      throw new Error("Failed to create product");
    }

    // Revalidate relevant paths
    revalidatePath("/seller");
    revalidatePath("/products");

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to create product",
      },
      { status: 500 }
    );
  }
}