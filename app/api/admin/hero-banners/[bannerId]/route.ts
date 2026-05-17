import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

// PATCH - Update hero banner (admin only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ bannerId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { bannerId } = await params;
    const body = await request.json();

    const banner = await prisma.heroBanner.update({
      where: { id: bannerId },
      data: body,
    });

    return NextResponse.json({ success: true, banner });
  } catch (error) {
    console.error('Error updating hero banner:', error);
    return NextResponse.json(
      { error: 'Failed to update hero banner' },
      { status: 500 }
    );
  }
}

// DELETE - Delete hero banner (admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ bannerId: string }> }
) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { bannerId } = await params;

    await prisma.heroBanner.delete({
      where: { id: bannerId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting hero banner:', error);
    return NextResponse.json(
      { error: 'Failed to delete hero banner' },
      { status: 500 }
    );
  }
}
