import { NextRequest, NextResponse } from 'next/server';

/**
 * Subdomain & custom-domain rewrites ONLY (not auth).
 * Next.js 16 proxy.ts entrypoint.
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const host = request.headers.get('host') ?? '';
  const hostname = host.split(':')[0].toLowerCase();

  // Skip internal Next.js routes and API routes
  if (
    url.pathname.startsWith('/_next') ||
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/login') ||
    url.pathname.startsWith('/admin') ||
    url.pathname.startsWith('/super-admin')
  ) {
    return NextResponse.next();
  }

  // demo.vardantra.com -> /demo
  if (hostname === 'demo.vardantra.com' || hostname.startsWith('demo.')) {
    if (!url.pathname.startsWith('/demo')) {
      url.pathname = `/demo${url.pathname === '/' ? '' : url.pathname}`;
      return NextResponse.rewrite(url);
    }
    return NextResponse.next();
  }

  // Root agency domain -> (marketing)
  if (
    hostname === 'vardantra.com' ||
    hostname === 'www.vardantra.com' ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1'
  ) {
    return NextResponse.next();
  }

  // Tenant subdomain: <tenant>.vardantra.com -> /s/<tenant>
  const subdomain = hostname.replace('.vardantra.com', '');
  if (subdomain && !url.pathname.startsWith(`/s/${subdomain}`)) {
    url.pathname = `/s/${subdomain}${url.pathname === '/' ? '' : url.pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
