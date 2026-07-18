import "server-only";
import { apiFetch, apiList, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type { UserRef } from "@/lib/api/types";

async function token() {
  return (await getTokens()).accessToken;
}

/** GET /users/:id/public — a public profile. Returns null on 404/403. */
export async function getUserPublic(userId: string): Promise<UserRef | null> {
  try {
    return await apiFetch<UserRef>(`/users/${encodeURIComponent(userId)}/public`, { token: await token() });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

/**
 * GET /users/search?q= [JWT]. Matches displayName only (not email, by design).
 * Returns [] for queries under 2 chars so callers can debounce without guarding.
 */
export async function searchUsers(
  q: string,
  params?: { page?: number; perPage?: number },
): Promise<UserRef[]> {
  const query = q.trim();
  if (query.length < 2) return [];
  const qs = new URLSearchParams({ q: query });
  if (params?.page) qs.set("page", String(params.page));
  if (params?.perPage) qs.set("perPage", String(params.perPage));
  const { items } = await apiList<UserRef>(`/users/search?${qs}`, { token: await token() });
  return items;
}
