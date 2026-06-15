import "server-only";
import { apiFetch, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  IceLocation, UpdateIceLocationDto, FindMeRequest, SendFindMeDto, FindMeAction,
} from "@/lib/api/types";

async function token() {
  return (await getTokens()).accessToken;
}
const enc = encodeURIComponent;

function asArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && Array.isArray((data as { items?: unknown }).items)) {
    return (data as { items: T[] }).items;
  }
  return [];
}

// ── Live location sharing ─────────────────────────────────────────────────────
/** PATCH /map/ice-location — start (sharingEnabled:true + coords) or stop sharing. */
export async function updateIceLocation(dto: UpdateIceLocationDto): Promise<IceLocation> {
  return apiFetch<IceLocation>(`/map/ice-location`, { method: "PATCH", body: dto, token: await token() });
}

/**
 * GET /map/ice-location/{userId}. Server-enforced consent: only an ICE contact
 * of a sharing-enabled target gets data; otherwise 403 (propagated) / 404 (→null).
 */
export async function getContactLocation(userId: string): Promise<IceLocation | null> {
  try {
    return await apiFetch<IceLocation>(`/map/ice-location/${enc(userId)}`, { token: await token() });
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null; // no record yet
    throw err; // 403 means "not authorised" — let the caller surface it honestly
  }
}

// ── Find Me ───────────────────────────────────────────────────────────────────
/** POST /map/find-me — receiver must be an ICE contact (else 403). */
export async function sendFindMe(dto: SendFindMeDto): Promise<FindMeRequest> {
  return apiFetch<FindMeRequest>(`/map/find-me`, { method: "POST", body: dto, token: await token() });
}

/** GET /map/find-me/incoming — pending requests addressed to the current user. */
export async function getIncomingFindMe(): Promise<FindMeRequest[]> {
  return asArray<FindMeRequest>(await apiFetch<unknown>(`/map/find-me/incoming`, { token: await token() }));
}

/** PATCH /map/find-me/{requestId} — only the recipient may accept/reject (else 403). */
export async function respondFindMe(requestId: string, action: FindMeAction): Promise<FindMeRequest> {
  return apiFetch<FindMeRequest>(`/map/find-me/${enc(requestId)}`, {
    method: "PATCH", body: { action }, token: await token(),
  });
}
