import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Pemeriksaan optimistis: hanya ada/tidaknya cookie. Validasi sesungguhnya ada di requireAdmin().
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();
  if (!req.cookies.has("admin_session")) return NextResponse.redirect(new URL("/admin/login", req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*"] };
