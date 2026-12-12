import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

// Optimistic gate only: every admin page and action re-checks the session itself.
export async function proxy(request: NextRequest) {
  const token = request.cookies.get("cb_admin")?.value;
  const isLogin = request.nextUrl.pathname === "/admin/login";

  let valid = false;
  if (token) {
    try {
      await jwtVerify(token, new TextEncoder().encode(process.env.AUTH_SECRET!));
      valid = true;
    } catch {}
  }

  if (!valid && !isLogin) {
    const login = new URL("/admin/login", request.url);
    const { pathname, search } = request.nextUrl;
    if (pathname !== "/admin") login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }
  // A signed token can still be revoked, so sending signed-in people away from the login page
  // is left to the page, which checks the session properly. Doing it here could loop.
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
