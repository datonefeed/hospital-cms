import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const isProtectedRoute = req.nextUrl.pathname.startsWith('/admin') || req.nextUrl.pathname.startsWith('/account')
  const isLoggedIn = !!req.auth

  if (isProtectedRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL('/login', req.url))
  }
})

export const config = {
  matcher: ['/admin/:path*', '/account/:path*'],
}
