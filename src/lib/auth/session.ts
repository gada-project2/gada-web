import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import type { CurrentUser, Tokens } from "@/lib/api/types";
const AT = "gada_at"; const RT = "gada_rt";
// secure:true ONLY when actually served over HTTPS — otherwise the browser
// drops the cookie on plain-HTTP deployments and login can't persist.
const isProd = process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_APP_URL?.startsWith("https");
const baseCookie = { httpOnly: true, secure: isProd, sameSite: "lax" as const, path: "/" };
const AT_MAXAGE = 900; const RT_MAXAGE = 30 * 24 * 60 * 60; // access 15 min (matches expiresIn), refresh 30 days
export async function getTokens() {
  const c = await cookies();
  return { accessToken: c.get(AT)?.value ?? null, refreshToken: c.get(RT)?.value ?? null };
}
export async function setSession(t: Tokens) {
  const c = await cookies();
  c.set(AT, t.accessToken, { ...baseCookie, maxAge: AT_MAXAGE });
  c.set(RT, t.refreshToken, { ...baseCookie, maxAge: RT_MAXAGE });
}
export async function clearSession() { const c = await cookies(); c.delete(AT); c.delete(RT); }
export async function refreshSession(): Promise<string | null> {
  const { refreshToken } = await getTokens();
  if (!refreshToken) return null;
  try {
    const t = await apiFetch<Tokens>("/auth/refresh", { method: "POST", body: { refreshToken } });
    await setSession(t); return t.accessToken;
  } catch { await clearSession(); return null; }
}
export async function getCurrentUser(): Promise<CurrentUser | null> {
  const { accessToken } = await getTokens();
  if (!accessToken) return null;
  try {
    // GET /auth/me returns { user, capabilities } — the profile is nested under
    // `user`. That object carries the flat capability booleans except
    // `requiresVerification`, which lives on `capabilities`; merge it in.
    const data = await apiFetch<{ user: CurrentUser; capabilities?: { requiresVerification?: boolean } }>(
      "/auth/me",
      { token: accessToken },
    );
    if (!data?.user) return null;
    return { ...data.user, requiresVerification: data.capabilities?.requiresVerification ?? false };
  } catch {
    return null;
  }
}
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser(); if (!user) redirect("/signin"); return user;
}
