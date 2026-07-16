import { NextResponse, type NextRequest } from "next/server";
const AT = "gada_at"; const RT = "gada_rt";
// secure:true ONLY when actually served over HTTPS (mirrors session.ts).
const isProd = process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_APP_URL?.startsWith("https");
const cookieBase = { httpOnly: true, secure: isProd, sameSite: "lax" as const, path: "/" };
const PROTECTED = ["/discover","/events","/tickets","/payments","/create","/manage","/circles","/messages","/volunteering","/notifications","/profile","/settings"];
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED.some((p) => pathname === p || pathname.startsWith(p + "/"));
  if (!isProtected) return NextResponse.next();
  const at = request.cookies.get(AT)?.value;
  const rt = request.cookies.get(RT)?.value;
  if (at) return NextResponse.next();
  if (!rt) return NextResponse.redirect(new URL("/signin", request.url));
  try {
    const res = await fetch(`${process.env.GADA_API_BASE}/auth/refresh`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken: rt }), cache: "no-store",
    });
    if (!res.ok) throw new Error("refresh failed");
    const { data } = (await res.json()) as { data: { accessToken: string; refreshToken: string } };
    request.cookies.set(AT, data.accessToken);
    const out = NextResponse.next({ request });
    out.cookies.set(AT, data.accessToken, { ...cookieBase, maxAge: 900 });
    out.cookies.set(RT, data.refreshToken, { ...cookieBase, maxAge: 30 * 24 * 60 * 60 });
    return out;
  } catch {
    const r = NextResponse.redirect(new URL("/signin", request.url));
    r.cookies.delete(AT); r.cookies.delete(RT); return r;
  }
}
export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
