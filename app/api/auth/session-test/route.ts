import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  try {
    // Check if session exists using Better Auth
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    return NextResponse.json({
      hasSession: !!session,
      session: session,
      cookies: request.cookies.getAll(),
      sessionCookie: request.cookies.get('better-auth.session_token'),
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message,
      hasSession: false,
    });
  }
}
