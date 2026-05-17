import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { prisma } from '@/lib/prisma';
import { restockProduct, adjustStock, getInventoryHistory } from '@/lib/inventory-service';
import { z } from 'zod';

const updateStockSchema = z.object({
  quantity: z.number().int(),
  action: z.enum(['RESTOCK', 'ADJUSTMENT', 'DAMAGE', 'LOSS']),
  reason: z.string().optional(),
});

// Get inventory details for a product
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId } = await params;

    // Get product with inventory details
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: {
        id: true,
        name: true,
        stock: true,
        lowStockThreshold: true,
        trackInventory: true,
        stockStatus: true,
        moq: true, // Include MOQ - don't interfere with it
        sellerId: true,
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    // Check if user is the seller or admin
    if (product.sellerId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Get inventory history
    const history = await getInventoryHistory(productId, 20);

    return NextResponse.json({
      product,
      history,
    });
  } catch (error) {
    console.error('Error fetching inventory:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inventory' },
      { status: 500 }
    );
  }
}

// Update inventory (restock, adjust, etc.)
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { productId } = await params;

    // Verify product ownership
    const product = await prisma.product.findUnique({
      where: { id: productId },
      select: { sellerId: true, trackInventory: true },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (product.sellerId !== session.user.id && session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!product.trackInventory) {
      return NextResponse.json(
        { error: 'Inventory tracking is disabled for this product' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const validation = updateStockSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: validation.error.issues },
        { status: 400 }
      );
    }

    const { quantity, action, reason } = validation.data;

    let updatedProduct;

    if (action === 'RESTOCK') {
      updatedProduct = await restockProduct(
        productId,
        quantity,
        session.user.id,
        reason
      );
    } else {
      updatedProduct = await adjustStock(
        productId,
        quantity,
        action,
        reason || `Stock ${action.toLowerCase()}`,
        session.user.id
      );
    }

    return NextResponse.json({
      success: true,
      product: updatedProduct,
    });
  } catch (error) {
    console.error('Error updating inventory:', error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : 'Failed to update inventory',
      },
      { status: 500 }
    );
  }
}
