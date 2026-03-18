import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const BUYER_OPEN_PATHS = new Set(["/dashboard", "/dashboard/kyc", "/dashboard/profile"]);
const ACTIVE_ONLY_PATHS = ["/dashboard/shop", "/dashboard/cart", "/dashboard/checkout", "/dashboard/orders", "/dashboard/credit", "/dashboard/invoices"];

export async function middleware(request: NextRequest) {
  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = request.nextUrl;

  if (!token) {
    if (pathname === "/setup") {
      return NextResponse.next();
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/setup" && token.role === "ADMIN") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (pathname.startsWith("/admin")) {
    if (token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  if (pathname.startsWith("/dashboard")) {
    if (token.role === "ADMIN") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }

    if (token.status !== "ACTIVE" && (ACTIVE_ONLY_PATHS.some((prefix) => pathname.startsWith(prefix)) || !BUYER_OPEN_PATHS.has(pathname))) {
      return NextResponse.redirect(new URL("/dashboard/kyc", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/setup"]
};
