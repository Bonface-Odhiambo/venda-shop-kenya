import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { addDisputeMessage, getDisputeById } from '@/lib/dispute-service';

export async function POST(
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

    const body = await request.json();
    const { message, isInternal } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const isAdmin = session.user.role === 'ADMIN';
    const isOwner = dispute.userId === session.user.id;
    const isVendor = dispute.order.items.some(
      (item: any) => item.product.sellerId === session.user.id
    );

    if (!isAdmin && !isOwner && !isVendor) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    let senderType: 'CUSTOMER' | 'VENDOR' | 'ADMIN' | 'SYSTEM' = 'CUSTOMER';
    if (isAdmin) {
      senderType = 'ADMIN';
    } else if (isVendor) {
      senderType = 'VENDOR';
    }

    const disputeMessage = await addDisputeMessage({
      disputeId: id,
      senderId: session.user.id,
      senderType,
      message,
      isInternal: isInternal && isAdmin,
    });

    return NextResponse.json({ message: disputeMessage }, { status: 201 });
  } catch (error: any) {
    console.error('Error adding dispute message:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to add message' },
      { status: 500 }
    );
  }
}
