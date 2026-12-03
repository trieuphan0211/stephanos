import { getSessionCookie } from 'better-auth/cookies'
import { NextResponse, type NextRequest } from 'next/server'

// Kiểm tra LẠC QUAN (chỉ xem có cookie phiên hay không) để chuyển hướng sớm.
// Kiểm tra THẬT nằm ở requireOwner() trong từng trang/Server Action.
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    const url = new URL('/login', request.url)
    url.searchParams.set('next', request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }
  const res = NextResponse.next()
  res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return res
}

export const config = { matcher: ['/admin/:path*'] }
