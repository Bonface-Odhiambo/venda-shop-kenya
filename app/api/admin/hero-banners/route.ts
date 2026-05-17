import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

// GET - Fetch all hero banners (admin or public)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('activeOnly') === 'true';

    const banners = await prisma.heroBanner.findMany({
      where: activeOnly ? { isActive: true } : undefined,
      orderBy: { displayOrder: 'asc' },
    });

    return NextResponse.json({ banners });
  } catch (error) {
    console.error('Error fetching hero banners:', error);
    return NextResponse.json(
      { error: 'Failed to fetch hero banners' },
      { status: 500 }
    );
  }
}

// POST - Create new hero banner (admin only)
export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const {
      title,
      subtitle,
      badge,
      price,
      category,
      bgColor,
      imageUrl,
      linkUrl,
      isActive,
      displayOrder,
    } = body;

    if (!title || !subtitle || !badge || !price || !category || !imageUrl) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const banner = await prisma.heroBanner.create({
      data: {
        title,
        subtitle,
        badge,
        price,
        category,
        bgColor: bgColor || 'from-primary to-green-600',
        imageUrl,
        linkUrl,
        isActive: isActive ?? true,
        displayOrder: displayOrder ?? 0,
      },
    });

    return NextResponse.json({ success: true, banner });
  } catch (error) {
    console.error('Error creating hero banner:', error);
    return NextResponse.json(
      { error: 'Failed to create hero banner' },
      { status: 500 }
    );
  }
}
