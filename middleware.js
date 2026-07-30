// src/middleware.js
import { NextResponse } from 'next/server';

export function middleware(request) {
  const token = request.cookies.get('token')?.value;
  const { pathname } = request.nextUrl;

  // Public routes
  const publicRoutes = ['/login', '/register', '/forgot-password', '/otp-verification', '/reset-password'];
  const isPublicRoute = publicRoutes.includes(pathname);
  const isHomePage = pathname === '/';

  // Admin routes - only admins can access these
  const adminRoutes = ['/users', '/devices'];
  const isAdminRoute = adminRoutes.some(route => pathname.startsWith(route));

  // If it's the home page, redirect based on token
  if (isHomePage) {
    if (token) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // If trying to access protected route without token
  if (!isPublicRoute && !token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAdminRoute && token) {

  }

  // If trying to access public route with token (already logged in)
  if (isPublicRoute && token) {
    const isPasswordResetFlow = ['/forgot-password', '/otp-verification', '/reset-password'].includes(pathname);
    if (!isPasswordResetFlow) {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};