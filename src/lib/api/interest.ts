import "server-only";
import { apiFetch } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";

export type InterestStatus = { interested: boolean; interestedCount: number };

async function token() {
  return (await getTokens()).accessToken;
}
const enc = encodeURIComponent;

/**
 * GET /events/:id/interest/status [JWT] → { interested, interestedCount }.
 * The event/gadaring response carries neither field, so this is the source of
 * truth for the toggle state and the count. Degrades to zero on failure.
 */
export async function getInterestStatus(gadaringId: string): Promise<InterestStatus> {
  try {
    return await apiFetch<InterestStatus>(`/events/${enc(gadaringId)}/interest/status`, { token: await token() });
  } catch {
    return { interested: false, interestedCount: 0 };
  }
}

/**
 * POST (mark) or DELETE (unmark) /events/:id/interest. Both return the updated
 * status; if the body is ever missing a field, re-read the authoritative status.
 */
export async function setInterest(gadaringId: string, interested: boolean): Promise<InterestStatus> {
  const res = await apiFetch<Partial<InterestStatus>>(`/events/${enc(gadaringId)}/interest`, {
    method: interested ? "POST" : "DELETE",
    token: await token(),
  });
  if (typeof res?.interested === "boolean" && typeof res?.interestedCount === "number") {
    return res as InterestStatus;
  }
  return getInterestStatus(gadaringId);
}
