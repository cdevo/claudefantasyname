import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, verifySessionToken } from "@/lib/admin-session";

// Route protection for /admin/* (operations §2). Next 16 renamed the
// middleware convention to proxy.ts (Node runtime by default, so the
// node:crypto HMAC verify works here). Defense in depth: the admin API
// route re-verifies the cookie itself.

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === "/admin/login";
  const authed = verifySessionToken(request.cookies.get(ADMIN_COOKIE)?.value);

  let response: NextResponse;
  if (!authed && !isLogin) {
    response = NextResponse.redirect(new URL("/admin/login", request.url));
  } else if (authed && isLogin) {
    response = NextResponse.redirect(new URL("/admin", request.url));
  } else {
    response = NextResponse.next();
  }

  // Admin is never indexable, whatever the page renders.
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  return response;
}

export const config = {
  matcher: "/admin/:path*",
};
