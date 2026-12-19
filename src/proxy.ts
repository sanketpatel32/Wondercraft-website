import { NextResponse, type NextRequest } from "next/server";
import { verifyJWT } from "./lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;
  const session = token ? await verifyJWT(token) : null;

  if (!session) {
    const response = pathname === "/login"
      ? NextResponse.next()
      : NextResponse.redirect(new URL("/login", request.url));
    if (token) response.cookies.delete("token");
    return response;
  }

  if (pathname === "/login" ||
      (pathname.startsWith("/dashboard/admins") && session.role !== "superadmin")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
