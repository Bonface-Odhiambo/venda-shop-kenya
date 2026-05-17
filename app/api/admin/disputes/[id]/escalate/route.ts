import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { escalateDispute } from '@/lib/dispute-service';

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
    const dispute = await escalateDispute(id, session.user.id);

    return NextResponse.json({ dispute });
  } catch (error: any) {
    console.error('Error escalating dispute:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to escalate dispute' },
      { status: 500 }
    );
  }
}
