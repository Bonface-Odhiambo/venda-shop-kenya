import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';
import { prisma } from '@/lib/prisma';
import { headers } from 'next/headers';

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const headersList = await headers();
    const session = await auth.api.getSession({
      headers: headersList,
    });

    if (!session?.user || session.user.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Get file type filter from query params
    const fileType = request.nextUrl.searchParams.get('fileType');

    // Build query
    const where: any = {};
    if (fileType && fileType !== 'ALL') {
      where.fileType = fileType;
    }

    // Fetch documents with uploader info
    const documents = await prisma.file.findMany({
      where,
      select: {
        id: true,
        name: true,
        url: true,
        fileType: true,
        sizeBytes: true,
        uploadedAt: true,
        uploadedBy: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        uploadedAt: 'desc',
      },
    });

    return NextResponse.json({
      documents,
      total: documents.length,
    });
  } catch (error) {
    console.error('Error fetching documents:', error);
    return NextResponse.json(
      { error: 'Failed to fetch documents' },
      { status: 500 }
    );
  }
}