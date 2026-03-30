import { NextRequest, NextResponse } from "next/server"
import { getTokenFromRequest } from "@/lib/auth"

const PROTECTED = ["/dashboard", "/planner", "/etf", "/insights", "/history", "/session"]
const AUTH_PAGES = ["/login"]

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl
  const isProtected = PROTECTED.some(p => pathname.startsWith(p))
  const isAuthPage = AUTH_PAGES.some(p => pathname.startsWith(p))

  const user = getTokenFromRequest(req)

  // Not logged in → trying to access protected page
  if (isProtected && !user) {
    const url = req.nextUrl.clone()
    url.pathname = "/login"
    url.searchParams.set("redirect", pathname)
    return NextResponse.redirect(url)
  }

  // Already logged in → trying to access login page
  if (isAuthPage && user) {
    const url = req.nextUrl.clone()
    url.pathname = "/dashboard"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
}
