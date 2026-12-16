import { NextResponse, type NextRequest } from 'next/server';

// A quick check so logged-out visitors never see a dashboard flash. The layouts verify the session and role for real.
export function proxy(request: NextRequest) {
  const signedIn = request.cookies.getAll().some(({ name }) => name.endsWith('better-auth.session_token'));
  if (signedIn) return NextResponse.next();
  const login = new URL('/login', request.url);
  login.searchParams.set('next', request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(login);
}

export const config = { matcher: ['/dashboard/:path*', '/checkout/:path*', '/payment/:path*'] };
