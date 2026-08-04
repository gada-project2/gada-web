import "server-only";
import { apiFetch, apiList, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  Dispute, DisputeDetail, DisputeListItem, DisputeMessage, DisputeStatus,
  CreateDisputeDto, Paginated,
} from "@/lib/api/types";

// gada-api src/disputes/* — all four endpoints are JWT-guarded (filer only),
// so every call carries the session token from the httpOnly cookie.
async function token() {
  return (await getTokens()).accessToken;
}
const enc = encodeURIComponent;

/** POST /disputes — file a new dispute. Returns the created (OPEN) dispute. */
export async function createDispute(input: CreateDisputeDto): Promise<Dispute> {
  return apiFetch<Dispute>("/disputes", { method: "POST", body: input, token: await token() });
}

/** GET /disputes/my?status=&page=&perPage= — my disputes, newest-active first. */
export async function listMyDisputes(
  q: { status?: DisputeStatus; page?: number; perPage?: number } = {},
): Promise<Paginated<DisputeListItem>> {
  const p = new URLSearchParams();
  p.set("page", String(q.page ?? 1));
  p.set("perPage", String(q.perPage ?? 20));
  if (q.status) p.set("status", q.status);
  const { items, meta } = await apiList<DisputeListItem>(`/disputes/my?${p.toString()}`, { token: await token() });
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? q.page ?? 1,
    perPage: meta?.perPage ?? q.perPage ?? 20,
  };
}

/** GET /disputes/:id — dispute + full thread. Returns null on 404/403 (missing
 *  or not-yours; the backend returns 404 for both) so callers can notFound(). */
export async function getDispute(id: string): Promise<DisputeDetail | null> {
  try {
    return await apiFetch<DisputeDetail>(`/disputes/${enc(id)}`, { token: await token() });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

/** POST /disputes/:id/messages — add a message (body 1–2000). Throws ApiError
 *  with code DISPUTE_CLOSED (400) if the dispute is terminal. */
export async function postDisputeMessage(id: string, body: string): Promise<DisputeMessage> {
  return apiFetch<DisputeMessage>(`/disputes/${enc(id)}/messages`, {
    method: "POST",
    body: { body },
    token: await token(),
  });
}
