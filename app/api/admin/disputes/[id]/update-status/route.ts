import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { updateDisputeStatus } from '@/lib/dispute-service';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const { status, adminNotes, resolution, resolutionType, refundAmount } = body;

    if (!status) {
      return NextResponse.json(
        { error: 'Status is required' },
        { status: 400 }
      );
    }

    const dispute = await updateDisputeStatus({
      disputeId: id,
      status,
      adminNotes,
      resolution,
      resolutionType,
      refundAmount,
      adminId: session.user.id,
    });

    return NextResponse.json({ dispute });
  } catch (error: any) {
    console.error('Error updating dispute status:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update dispute status' },
      { status: 500 }
    );
  }
}
