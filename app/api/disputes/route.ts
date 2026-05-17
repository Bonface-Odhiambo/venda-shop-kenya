import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { getAllDisputes } from '@/lib/dispute-service';

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    const category = searchParams.get('category') || undefined;
    const priority = searchParams.get('priority') || undefined;

    let filters: any = { status, category, priority };

    if (session.user.role === 'SELLER') {
      filters.vendorId = session.user.id;
    } else if (session.user.role === 'BUYER') {
      filters.userId = session.user.id;
    }

    const disputes = await getAllDisputes(filters);

    return NextResponse.json({ disputes });
  } catch (error: any) {
    console.error('Error fetching disputes:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch disputes' },
      { status: 500 }
    );
  }
}
