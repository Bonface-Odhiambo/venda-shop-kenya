import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { getAllReturnRequests, getReturnStatistics } from '@/lib/return-service';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session || session.user.role !== 'ADMIN') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action');
    const status = searchParams.get('status');

    if (action === 'statistics') {
      const statistics = await getReturnStatistics();
      return NextResponse.json({ statistics });
    }

    const filters: any = {};
    if (status) {
      filters.status = status;
    }

    const returns = await getAllReturnRequests(filters);

    return NextResponse.json({ returns });
  } catch (error: any) {
    console.error('Error fetching returns:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch returns' },
      { status: 500 }
    );
  }
}
