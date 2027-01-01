import { NextRequest, NextResponse } from "next/server";

const AUTH_ROUTES = ['/login', '/signup']
const OPEN_ROUTES = ['/']

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const token = req.cookies.get('accessToken')?.value
console.log('PROXY:', pathname, 'token:', !!token) 
  if (OPEN_ROUTES.includes(pathname)) return NextResponse.next()

  const isAuthRoute = AUTH_ROUTES.includes(pathname)

  if (!token) {
    if (isAuthRoute) return NextResponse.next()

    const url = req.nextUrl.clone()
    url.pathname = '/login'
    url.search = ''
    url.searchParams.set('from', pathname)
    return NextResponse.redirect(url)
  }

  if (isAuthRoute) {
    const url = req.nextUrl.clone()
    url.pathname = '/'
    url.search = ''
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
}