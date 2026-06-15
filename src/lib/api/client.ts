import "server-only";
const BASE = process.env.GADA_API_BASE;
export class ApiError extends Error {
  constructor(public status: number, public code?: string, message?: string) {
    super(message ?? code ?? `Request failed (${status})`); this.name = "ApiError";
  }
}
type FetchOpts = { method?: string; body?: unknown; token?: string | null; cache?: RequestCache; revalidate?: number };
type Envelope = { data?: unknown; meta?: { page: number; perPage: number; total: number } };
async function request(path: string, opts: FetchOpts): Promise<Envelope> {
  if (!BASE) throw new Error("GADA_API_BASE is not set");
  const { method = "GET", body, token, cache, revalidate } = opts;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: cache ?? "no-store",
    ...(revalidate !== undefined ? { next: { revalidate } } : {}),
  });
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
export async function apiList<T>(path: string, opts: FetchOpts = {}) {
  const json = await request(path, opts); return { items: (json.data ?? []) as T[], meta: json.meta };
}
