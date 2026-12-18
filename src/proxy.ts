import { NextRequest, NextResponse } from 'next/server';

const EXCLUDED_PREFIXES = [
  '/api/webhooks',
  '/api',
  '/admin',
  '/super-admin',
  '/demo',
  '/login',
  '/_next/static',
  '/_next/image',
];

const STATIC_EXT_REGEX = /\.(svg|png|jpg|jpeg|webp|glb|usdz|ico)$/i;

/**
 * Subdomain & custom-domain rewrites ONLY (not auth, no runtime export).
 */
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const { pathname } = url;

  if (
    pathname === '/favicon.ico' ||
    STATIC_EXT_REGEX.test(pathname) ||
    EXCLUDED_PREFIXES.some((prefix) => pathname.startsWith(prefix))
  ) {
    return NextResponse.next();
  }

  const host = request.headers.get('host') ?? '';
  const hostname = host.split(':')[0].toLowerCase();
  const rootDomain = (process.env.NEXT_PUBLIC_ROOT_DOMAIN ?? 'vardantra.com').toLowerCase();

  // demo.<rootDomain> -> /demo
  if (hostname === `demo.${rootDomain}` || hostname.startsWith('demo.')) {
    url.pathname = `/demo${pathname === '/' ? '' : pathname}`;
    return NextResponse.rewrite(url);
  }

  // Root agency domain, Vercel deployment hostnames, or local dev -> normal routing
  if (
    hostname === rootDomain ||
    hostname === `www.${rootDomain}` ||
    hostname.endsWith('.vercel.app') ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1'
  ) {
    return NextResponse.next();
  }

  // Client subdomain (<tenant>.<rootDomain>) or custom domain -> /s/[tenant]
  const tenantSlug = hostname.endsWith(`.${rootDomain}`)
    ? hostname.slice(0, -(rootDomain.length + 1))
    : hostname;

  if (tenantSlug && !pathname.startsWith(`/s/${tenantSlug}`)) {
    url.pathname = `/s/${tenantSlug}${pathname === '/' ? '' : pathname}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
