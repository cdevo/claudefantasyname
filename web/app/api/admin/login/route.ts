import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, createSessionToken } from "@/lib/admin-session";

// POST /api/admin/login — checks the submitted password against
// ADMIN_PASSWORD and sets the signed session cookie (operations §2).
// Plain form POST so the login page needs no client JS.

function passwordMatches(submitted: string, expected: string): boolean {
  const a = Buffer.from(submitted, "utf8");
  const b = Buffer.from(expected, "utf8");
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: NextRequest) {
  const expected = process.env.ADMIN_PASSWORD;
  const form = await request.formData();
  const password = form.get("password");

  if (
    !expected ||
    typeof password !== "string" ||
    !passwordMatches(password, expected)
  ) {
    return NextResponse.redirect(new URL("/admin/login?error=1", request.url), 303);
  }

  const response = NextResponse.redirect(new URL("/admin", request.url), 303);
  response.cookies.set({
    name: ADMIN_COOKIE,
    value: createSessionToken(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60, // matches the token's 7-day expiry
  });
  return response;
}
