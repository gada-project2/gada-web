import "server-only";
import { cookies } from "next/headers";
import type { Tokens } from "@/lib/api/types";

// Cookie handling mirrors session.ts / proxy.ts. Kept self-contained (no import
// of the API client) so client.ts can import THIS to refresh on a 401 without
// creating an import cycle.
const AT = "gada_at";
const RT = "gada_rt";
const isProd =
  process.env.NODE_ENV === "production" &&
  process.env.NEXT_PUBLIC_APP_URL?.startsWith("https");
const baseCookie = { httpOnly: true, secure: isProd, sameSite: "lax" as const, path: "/" };
const AT_MAXAGE = 900;
const RT_MAXAGE = 30 * 24 * 60 * 60;
const BASE =
  process.env.GADA_API_BASE ??
  process.env.NEXT_PUBLIC_API_BASE ??
  "https://api.gadaapp.com/v1";

/**
 * Exchange the refresh-token cookie for a fresh access token via POST /auth/refresh.
 * Returns the new access token, or null when there is no refresh token or the
 * refresh fails. Uses a plain fetch (not the API client) so it can never recurse
 * back into the 401 handler that calls it.
 *
 * Persisting the rotated tokens is best-effort: cookie writes succeed in a Server
 * Action / Route Handler but are a no-op during a Server Component render (where
 * the cookie store is read-only). In the render case the caller still retries the
 * request with the new token in-memory, and the middleware persists on the next
 * request once the short-lived access-token cookie has expired.
 */
export async function refreshAccessToken(): Promise<string | null> {
  const store = await cookies();
  const refreshToken = store.get(RT)?.value;
  if (!refreshToken) return null;

  let tokens: Tokens;
  try {
    const res = await fetch(`${BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    if (!res.ok) {
      // Refresh token is dead — best-effort clear so the next request's middleware
      // sees no session and redirects to /signin.
      try { store.delete(AT); store.delete(RT); } catch { /* read-only render */ }
      return null;
    }
    const json = (await res.json()) as { data?: Tokens } & Partial<Tokens>;
    tokens = (json.data ?? json) as Tokens;
    if (!tokens?.accessToken) return null;
  } catch {
    return null;
  }

  try {
    store.set(AT, tokens.accessToken, { ...baseCookie, maxAge: AT_MAXAGE });
    store.set(RT, tokens.refreshToken, { ...baseCookie, maxAge: RT_MAXAGE });
  } catch {
    // Read-only cookie context (Server Component render) — skip persistence.
  }

  return tokens.accessToken;
}
