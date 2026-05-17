import { prisma } from './prisma';
import { StockStatus, InventoryAction } from '@prisma/client';

/**
 * Update product stock and log the change
 */
export async function updateStock(
  productId: string,
  quantity: number,
  action: InventoryAction,
  reason?: string,
  orderId?: string,
  userId?: string
) {
  return await prisma.$transaction(async (tx) => {
    // Get current product
    const product = await tx.product.findUnique({
      where: { id: productId },
      select: { stock: true, lowStockThreshold: true, trackInventory: true },
    });

    if (!product) {
      throw new Error('Product not found');
    }

    if (!product.trackInventory) {
      // If inventory tracking is disabled, don't update stock
      return product;
    }

    const previousQty = product.stock;
    const newQty = previousQty + quantity;

    if (newQty < 0) {
      throw new Error('Insufficient stock');
    }

    // Determine stock status
    let stockStatus: StockStatus;
    if (newQty === 0) {
      stockStatus = 'OUT_OF_STOCK';
    } else if (newQty <= product.lowStockThreshold) {
      stockStatus = 'LOW_STOCK';
    } else {
      stockStatus = 'IN_STOCK';
    }

    // Update product stock
    const updatedProduct = await tx.product.update({
      where: { id: productId },
      data: {
        stock: newQty,
        stockStatus,
      },
    });

    // Log inventory change
    await tx.inventoryHistory.create({
      data: {
        productId,
        action,
        quantity: Math.abs(quantity),
        previousQty,
        newQty,
        reason,
        orderId,
        userId,
      },
    });

    return updatedProduct;
  });
}

/**
 * Deduct stock when order is placed
 */
export async function deductStock(
  productId: string,
  quantity: number,
  orderId: string,
  userId: string
) {
  return await updateStock(
    productId,
    -quantity,
    'SALE',
    'Order placed',
    orderId,
    userId
  );
}

/**
 * Restore stock when order is cancelled
 */
export async function restoreStock(
  productId: string,
  quantity: number,
  orderId: string,
  reason: string = 'Order cancelled'
) {
  return await updateStock(
    productId,
    quantity,
    'RETURN',
    reason,
    orderId
  );
}

/**
 * Restock product (seller adds inventory)
 */
export async function restockProduct(
  productId: string,
  quantity: number,
  userId: string,
  reason?: string
) {
  return await updateStock(
    productId,
    quantity,
    'RESTOCK',
    reason || 'Manual restock',
    undefined,
    userId
  );
}

/**
 * Adjust stock (for corrections, damage, loss)
 */
export async function adjustStock(
  productId: string,
  quantity: number,
  action: InventoryAction,
  reason: string,
  userId: string
) {
  return await updateStock(
    productId,
    quantity,
    action,
    reason,
    undefined,
    userId
  );
}

/**
 * Check if product has sufficient stock
 */
export async function checkStock(productId: string, quantity: number): Promise<boolean> {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { stock: true, trackInventory: true },
  });

  if (!product) {
    return false;
  }

  if (!product.trackInventory) {
    return true; // If tracking is disabled, always allow
  }

  return product.stock >= quantity;
}

/**
 * Get low stock products for a seller
 */
export async function getLowStockProducts(sellerId: string) {
  return await prisma.product.findMany({
    where: {
      sellerId,
      trackInventory: true,
      OR: [
        { stockStatus: 'LOW_STOCK' },
        { stockStatus: 'OUT_OF_STOCK' },
      ],
    },
    include: {
      images: {
        take: 1,
      },
      category: {
        select: {
          name: true,
        },
      },
    },
    orderBy: {
      stock: 'asc',
    },
  });
}

/**
 * Get inventory history for a product
 */
export async function getInventoryHistory(
  productId: string,
  limit: number = 50
) {
  return await prisma.inventoryHistory.findMany({
    where: { productId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

/**
 * Bulk update stock for multiple products
 */
export async function bulkUpdateStock(
  updates: Array<{
    productId: string;
    quantity: number;
    action: InventoryAction;
    reason?: string;
  }>,
  userId: string
) {
  const results = [];

  for (const update of updates) {
    try {
      const result = await updateStock(
        update.productId,
        update.quantity,
        update.action,
        update.reason,
        undefined,
        userId
      );
      results.push({ success: true, productId: update.productId, result });
    } catch (error) {
      results.push({
        success: false,
        productId: update.productId,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  return results;
}
