import { clerkMiddleware } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

import { authEnv } from '@/config/auth';
import { auth } from '@/libs/next-auth';

import { OAUTH_AUTHORIZED } from './const/auth';

export const config = {
  matcher: [
   // Protect all routes except for
    '/((?!api/auth/session|api/auth/providers|api/auth/callback|api/auth/callback/keycloak|/api/auth/signout|api/auth/signin|api/auth/signin/keycloak|api/auth/csrf|api|trpc|_next/static|_next/image|favicon.ico|/|/welcome|/manifest.json|/icons/.*|/images/.*|/og/.*|/screenshots/.*).*)',
    // Include API routes if they need protection
    '/api/(.*)',
    '/trpc/(.*)',
  ],
};

const defaultMiddleware = () => NextResponse.next();

const nextAuthMiddleware = auth((req) => {
   // Skip required paths
  if (
    req.nextUrl.pathname === '/' ||
    req.nextUrl.pathname === '/welcome' ||
    req.nextUrl.pathname === '/manifest.json' ||
    req.nextUrl.pathname.startsWith('/icons/') ||
    req.nextUrl.pathname.startsWith('/images/') ||
    req.nextUrl.pathname.startsWith('/og/') ||
    req.nextUrl.pathname.startsWith('/screenshots/') ||
    req.nextUrl.pathname === '/api/auth/session' ||
    req.nextUrl.pathname === '/api/auth/providers' ||
    req.nextUrl.pathname === '/api/auth/signin' ||
    req.nextUrl.pathname === '/api/auth/signin/keycloak' ||
    req.nextUrl.pathname === '/api/auth/csrf' ||
    req.nextUrl.pathname === '/api/auth/callback' ||
    req.nextUrl.pathname === '/api/auth/callback/keycloak' ||
    req.nextUrl.pathname === '/api/auth/signout' ||
    req.nextUrl.pathname === '/auth/error'
  ) {
    return NextResponse.next();
  }

  // Retrieve session using getToken
  //const session = await getToken({ req, secret: process.env.NEXT_AUTH_SECRET });
  // Just check if session exists
  const session = req.auth;

  // Check if session exists and is valid
  //const isLoggedIn = session?.exp && session.exp > Date.now() / 1000;
  // Check if next-auth throws errors
  // refs: https://github.com/lobehub/lobe-chat/pull/1323
  const isLoggedIn = !!session?.expires;

  if (!isLoggedIn) {
    return NextResponse.redirect( new URL('/welcome', req.url));
  }

  // Remove & amend OAuth authorized header
  const requestHeaders = new Headers(req.headers);

  // Check session for errors
  const hasRefreshTokenError = session?.error === "NoRefreshTokenError" || session?.error === "RefreshAccessTokenError";

  requestHeaders.delete(OAUTH_AUTHORIZED);
  if (isLoggedIn && !hasRefreshTokenError) requestHeaders.set(OAUTH_AUTHORIZED, 'true');

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
});

export default authEnv.NEXT_PUBLIC_ENABLE_CLERK_AUTH
  ? clerkMiddleware()
  : authEnv.NEXT_PUBLIC_ENABLE_NEXT_AUTH
    ? nextAuthMiddleware
    : defaultMiddleware;
