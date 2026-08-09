import "server-only";
import { apiFetch, apiList, apiRaw, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  Gadaring, GadaringFilters, Paginated, TicketTier, PingPoint, VolunteerRole, Assignee,
  GadaringReview, ReviewSummary, GadaringReviewsPage, RestrictedGadaringTeaser,
} from "@/lib/api/types";

const EMPTY_SUMMARY: ReviewSummary = {
  avgOverall: null, avgOrganisation: null, avgVenue: null, avgValue: null, avgSafety: null,
  total: 0, distribution: { "1": 0, "2": 0, "3": 0, "4": 0, "5": 0 },
};

// Build a query string from defined filter values only.
function qs(filters: GadaringFilters): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (v === undefined || v === null || v === "") continue;
    p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

// Responses aren't formally typed in the spec, so accept either a bare array or
// an { items } page wrapper.
function asArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === "object" && Array.isArray((data as { items?: unknown }).items)) {
    return (data as { items: T[] }).items;
  }
  return [];
}

// Public reads — no token needed. The live API returns the page items under
// `data` (array) with pagination in a top-level `meta` ({ page, perPage, total,
// totalPages }), which is exactly what apiList() unwraps.
export async function listGadarings(filters: GadaringFilters = {}): Promise<Paginated<Gadaring>> {
  const { items, meta } = await apiList<Gadaring>(`/events${qs(filters)}`);
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? filters.page ?? 1,
    perPage: meta?.perPage ?? filters.perPage ?? 20,
  };
}

export async function getTrending(filters: GadaringFilters = {}): Promise<Gadaring[]> {
  return asArray<Gadaring>(await apiFetch<unknown>(`/events/trending${qs(filters)}`));
}

export async function getSponsored(filters: GadaringFilters = {}): Promise<Gadaring[]> {
  return asArray<Gadaring>(await apiFetch<unknown>(`/events/sponsored${qs(filters)}`));
}

/**
 * Returns null on 403/404 (missing or private) so callers can notFound().
 * GET /events/:id is public, but the per-user `myPurchase` field is only
 * populated when the request carries a valid Bearer token — so attach the
 * token when the viewer is logged in, while still working for anonymous
 * visitors (no token = the event still renders, `myPurchase` just stays null).
 *
 * A MEMBERS_ONLY event a non-member/non-owner viewer can't see in full comes
 * back as a normal 200 with the restricted-teaser shape (EventsService#findOne
 * calls membersOnlyTeaser(), it does NOT throw 403) — so that case is NOT one
 * of the caught statuses below; callers must branch on `"restricted" in`.
 */
export async function getGadaring(id: string): Promise<Gadaring | RestrictedGadaringTeaser | null> {
  try {
    const { accessToken } = await getTokens();
    return await apiFetch<Gadaring | RestrictedGadaringTeaser>(`/events/${id}`, { token: accessToken ?? undefined });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

/**
 * GET /events/:id/reviews [public]. The envelope carries `data` (list) plus a
 * top-level `summary` and `meta`, so we read the whole envelope via apiRaw.
 * Degrades to an empty page on failure so the detail tab still renders.
 */
export async function getEventReviews(
  id: string,
  params?: { page?: number; perPage?: number },
): Promise<GadaringReviewsPage> {
  const q = new URLSearchParams();
  if (params?.page) q.set("page", String(params.page));
  if (params?.perPage) q.set("perPage", String(params.perPage));
  const suffix = q.toString() ? `?${q}` : "";
  try {
    const env = await apiRaw<{ data?: GadaringReview[]; summary?: ReviewSummary; meta?: GadaringReviewsPage["meta"] }>(
      `/events/${id}/reviews${suffix}`,
    );
    const reviews = env.data ?? [];
    return {
      reviews,
      summary: env.summary ?? EMPTY_SUMMARY,
      meta: env.meta ?? { page: params?.page ?? 1, perPage: params?.perPage ?? 20, total: reviews.length },
    };
  } catch {
    return { reviews: [], summary: EMPTY_SUMMARY, meta: { page: 1, perPage: 20, total: 0 } };
  }
}

// Sub-resources are supplementary — degrade to empty on failure so the detail
// page still renders with empty states.
export async function getTickets(id: string): Promise<TicketTier[]> {
  try {
    return asArray<TicketTier>(await apiFetch<unknown>(`/events/${id}/tickets`));
  } catch {
    return [];
  }
}

export async function getVolunteerConfig(id: string): Promise<VolunteerRole[]> {
  try {
    const data = await apiFetch<unknown>(`/events/${id}/volunteer-config`);
    if (data && typeof data === "object" && Array.isArray((data as { roles?: unknown }).roles)) {
      return (data as { roles: VolunteerRole[] }).roles;
    }
    return asArray<VolunteerRole>(data);
  } catch {
    return [];
  }
}

export async function getPingPoints(id: string): Promise<PingPoint[]> {
  try {
    return asArray<PingPoint>(await apiFetch<unknown>(`/events/${id}/ping-points`));
  } catch {
    return [];
  }
}

export async function getAssignees(id: string): Promise<Assignee[]> {
  try {
    return asArray<Assignee>(await apiFetch<unknown>(`/events/${id}/assignees`));
  } catch {
    return [];
  }
}
