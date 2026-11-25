import { NextResponse } from 'next/server'
import { getToken } from 'next-auth/jwt'

export async function middleware(request) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
  const { pathname, search } = request.nextUrl

  if (pathname.startsWith('/admin')) {
    if (!token) {
      const url = new URL('/login', request.url)
      url.searchParams.set('role', 'admin')
      url.searchParams.set('callbackUrl', pathname + search)
      return NextResponse.redirect(url)
    }

    if (token.role !== 'admin') {
      return NextResponse.redirect(new URL('/dashboard', request.url))
    }
  }

  if ((pathname.startsWith('/dashboard') || pathname.startsWith('/services/booking')) && !token) {
    const url = new URL('/login', request.url)
    url.searchParams.set('callbackUrl', pathname + search)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/services/booking/:path*']
}
