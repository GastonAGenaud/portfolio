import { type NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();
  if (url.pathname === '/' && request.method === 'GET') {
    const saved = request.cookies.get('portfolio-language')?.value;
    const preferred = (request.headers.get('accept-language') || '')
      .toLowerCase()
      .split(',')
      .map((item) => {
        const [tag, q = '1'] = item.trim().split(/;\s*q=/);
        return { lang: tag.split('-')[0], weight: Number(q) };
      })
      .filter((item) => ['en', 'es'].includes(item.lang) && item.weight > 0)
      .sort((a, b) => b.weight - a.weight)[0]?.lang;
    if ((saved || preferred) === 'es') {
      url.pathname = '/es';
      const redirect = NextResponse.redirect(url);
      redirect.headers.set('Cache-Control', 'private, no-store');
      redirect.headers.set('Vary', 'Accept-Language, Cookie');
      return redirect;
    }
  }
  const spanish = /^\/es(\/|$)/.test(url.pathname);
  if (spanish) url.pathname = url.pathname.slice(3) || '/';
  const headers = new Headers(request.headers);
  headers.set('x-portfolio-path', url.pathname);
  headers.set('x-portfolio-lang', spanish ? 'es' : 'en');
  const options = { request: { headers } };
  return NextResponse.next(options);
}
export const config = { matcher: ['/((?!api/|_next/|.*\\..*).*)'] };
