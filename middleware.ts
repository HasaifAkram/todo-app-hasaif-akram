import { NextRequest, NextResponse } from "next/server"

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Allow all API routes to pass through without middleware interference
  if (pathname.startsWith("/api")) {
    return NextResponse.next()
  }

  // Get session token from cookies
  const sessionToken =
    req.cookies.get("better-auth.session_token")?.value ||
    req.cookies.get("__Secure-better-auth.session_token")?.value

  // Protect dashboard and pricing routes
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/pricing")) {
    if (!sessionToken) {
      return NextResponse.redirect(new URL("/login", req.url))
    }
  }

  // Redirect logged in users away from login/register
  if (pathname.startsWith("/login") || pathname.startsWith("/register")) {
    if (sessionToken) {
      return NextResponse.redirect(new URL("/dashboard", req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/dashboard/:path*", "/pricing/:path*", "/login", "/register", "/api/:path*"],
}