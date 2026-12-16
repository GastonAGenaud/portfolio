import { type NextRequest,NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  const spanish = /^\/es(\/|$)/.test(url.pathname);
  if (spanish) url.pathname = url.pathname.slice(3) || '/';
  const headers = new Headers(request.headers);
  headers.set('x-portfolio-path', url.pathname);
  headers.set('x-portfolio-lang', spanish ? 'es' : 'en');
  const options = { request: { headers } };
  return NextResponse.next(options);
}
export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)'] };
