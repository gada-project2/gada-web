import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api/client";
import type { CurrentUser, Tokens } from "@/lib/api/types";
const AT = "gada_at"; const RT = "gada_rt";
const isProd = process.env.NODE_ENV === "production";
const baseCookie = { httpOnly: true, secure: isProd, sameSite: "lax" as const, path: "/" };
const AT_MAXAGE = 60 * 14; const RT_MAXAGE = 60 * 60 * 24 * 30;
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
  try { return await apiFetch<CurrentUser>("/auth/me", { token: accessToken }); } catch { return null; }
}
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser(); if (!user) redirect("/signin"); return user;
}
