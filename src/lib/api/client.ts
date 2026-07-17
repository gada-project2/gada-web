import "server-only";
import { refreshAccessToken } from "@/lib/auth/refresh";
const BASE = process.env.GADA_API_BASE
  ?? process.env.NEXT_PUBLIC_API_BASE
  ?? "https://api.gadaapp.com/v1";
export class ApiError extends Error {
  constructor(public status: number, public code?: string, message?: string) {
    super(message ?? code ?? `Request failed (${status})`); this.name = "ApiError";
  }
}
type FetchOpts = { method?: string; body?: unknown; token?: string | null; cache?: RequestCache; revalidate?: number };
type Envelope = { data?: unknown; meta?: { page: number; perPage: number; total: number } };
async function request(path: string, opts: FetchOpts, isRetry = false): Promise<Envelope> {
  if (!BASE) throw new Error("GADA_API_BASE is not set");
  const { method = "GET", body, token, cache, revalidate } = opts;
  // Only send a JSON content-type when there's actually a body — the API rejects
  // an empty body paired with `Content-Type: application/json` (400 BAD_REQUEST),
  // which breaks body-less requests (DELETEs, POSTs like publish/cancel).
  const hasBody = body !== undefined;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      ...(hasBody ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: hasBody ? JSON.stringify(body) : undefined,
    cache: cache ?? "no-store",
    ...(revalidate !== undefined ? { next: { revalidate } } : {}),
  });
  // The access token can be expired while its cookie is still present (the
  // middleware only refreshes when the cookie is ABSENT). On a 401, refresh once
  // and retry with the new token. The `/auth/` guard + one-shot flag prevent loops.
  if (res.status === 401 && !isRetry && !path.startsWith("/auth/")) {
    const newToken = await refreshAccessToken();
    if (newToken) return request(path, { ...opts, token: newToken }, true);
  }
  let json: unknown = null;
  try { json = await res.json(); } catch {}
  if (!res.ok) {
    const e = (json ?? {}) as { error?: { code?: string; message?: string }; message?: string };
    throw new ApiError(res.status, e.error?.code, e.error?.message ?? e.message);
  }
  return (json ?? {}) as Envelope;
}
export async function apiFetch<T>(path: string, opts: FetchOpts = {}): Promise<T> {
  const json = await request(path, opts); return (json.data ?? json) as T;
}
// Returns the whole envelope, not just `data` — for endpoints that put sibling
// fields alongside data (e.g. reviews carry a top-level `summary` + `meta`).
export async function apiRaw<T>(path: string, opts: FetchOpts = {}): Promise<T> {
  return (await request(path, opts)) as T;
}
export async function apiList<T>(path: string, opts: FetchOpts = {}) {
  const json = await request(path, opts); return { items: (json.data ?? []) as T[], meta: json.meta };
}
