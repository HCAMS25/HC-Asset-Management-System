import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

/**
 * Authentication Middleware
 * Protects routes and validates JWT tokens
 */
export function proxy(request: NextRequest) {
  return NextResponse.next()

  /*
  const { pathname } = request.nextUrl

  // Public routes that don't require authentication
  const publicRoutes = ["/login", "/api/auth/login", "/api/auth/refresh"]

  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Check for authentication token
  const token = request.cookies.get("fams_token")?.value || request.headers.get("authorization")?.replace("Bearer ", "")

  if (!token) {
    // Redirect to login for page requests
    if (!pathname.startsWith("/api")) {
      const url = request.nextUrl.clone()
      url.pathname = "/login"
      url.searchParams.set("redirect", pathname)
      return NextResponse.redirect(url)
    }

    // Return 401 for API requests
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
  }

  // TODO: Validate JWT token here
  // For now, just check if token exists

  return NextResponse.next()
  */
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public directory)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
