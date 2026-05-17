import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { getDisputeById } from '@/lib/dispute-service';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const dispute = await getDisputeById(id);

    if (!dispute) {
      return NextResponse.json({ error: 'Dispute not found' }, { status: 404 });
    }

    const isAdmin = session.user.role === 'ADMIN';
    const isOwner = dispute.userId === session.user.id;
    const isVendor = dispute.order.items.some(
      (item: any) => item.product.sellerId === session.user.id
    );

    if (!isAdmin && !isOwner && !isVendor) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    return NextResponse.json({ dispute });
  } catch (error: any) {
    console.error('Error fetching dispute:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch dispute' },
      { status: 500 }
    );
  }
}
