import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";

export default auth(async function middleware(req: NextRequest) {
  const { nextUrl } = req;

  // Public routes
  if (nextUrl.pathname.startsWith("/login")) return NextResponse.next();
  if (nextUrl.pathname.startsWith("/api/auth")) return NextResponse.next();

  const isProtected =
    nextUrl.pathname.startsWith("/items") ||
    nextUrl.pathname.startsWith("/api/items");

  if (!isProtected) return NextResponse.next();

  // auth() injects req.auth when session exists
  // If no session, redirect or 401
  // @ts-expect-error - auth typing varies by version; runtime is OK
  const session = req.auth;

  if (!session?.user) {
    if (nextUrl.pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = new URL("/login", req.url);
    url.searchParams.set("next", nextUrl.pathname + nextUrl.search);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/items/:path*", "/api/items/:path*"],
};
