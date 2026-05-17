"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function createCategory(formData: {
  name: string;
  description?: string;
}) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    // Check if category with same name already exists
    const existingCategory = await prisma.productCategory.findFirst({
      where: {
        name: {
          equals: formData.name,
          mode: "insensitive",
        },
      },
    });

    if (existingCategory) {
      return {
        success: false,
        error: "A category with this name already exists",
      };
    }

    // Create the category
    const category = await prisma.productCategory.create({
      data: {
        id: `cat_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: formData.name.trim(),
        description: formData.description?.trim() || null,
      },
    });

    revalidatePath("/admin/product-categories");
    return {
      success: true,
      message: "Category created successfully",
      category,
    };
  } catch (error) {
    console.error("Error creating category:", error);
    return {
      success: false,
      error: "Failed to create category",
    };
  }
}

export async function updateCategory(
  categoryId: string,
  formData: {
    name: string;
    description?: string;
  }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    // Check if another category with same name already exists
    const existingCategory = await prisma.productCategory.findFirst({
      where: {
        name: {
          equals: formData.name,
          mode: "insensitive",
        },
        id: {
          not: categoryId,
        },
      },
    });

    if (existingCategory) {
      return {
        success: false,
        error: "A category with this name already exists",
      };
    }

    // Update the category
    const category = await prisma.productCategory.update({
      where: { id: categoryId },
      data: {
        name: formData.name.trim(),
        description: formData.description?.trim() || null,
      },
    });

    revalidatePath("/admin/product-categories");
    return {
      success: true,
      message: "Category updated successfully",
      category,
    };
  } catch (error) {
    console.error("Error updating category:", error);
    return {
      success: false,
      error: "Failed to update category",
    };
  }
}

export async function deleteCategory(categoryId: string) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    // Check if category has products
    const productsCount = await prisma.product.count({
      where: { categoryId },
    });

    if (productsCount > 0) {
      return {
        success: false,
        error: `Cannot delete category. It has ${productsCount} product(s) assigned to it.`,
      };
    }

    // Delete the category
    await prisma.productCategory.delete({
      where: { id: categoryId },
    });

    revalidatePath("/admin/product-categories");
    return {
      success: true,
      message: "Category deleted successfully",
    };
  } catch (error) {
    console.error("Error deleting category:", error);
    return {
      success: false,
      error: "Failed to delete category",
    };
  }
}

export async function getCategories() {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    // Check if user is authenticated and is an admin
    if (!session?.user || session.user.role !== "ADMIN") {
      throw new Error("Unauthorized");
    }

    const categories = await prisma.productCategory.findMany({
      include: {
        _count: {
          select: {
            products: true,
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    return categories;
  } catch (error) {
    console.error("Error fetching categories:", error);
    throw new Error("Failed to fetch categories");
  }
}
