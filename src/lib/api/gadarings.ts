import "server-only";
import { apiFetch, apiList, ApiError } from "@/lib/api/client";
import type {
  Gadaring, GadaringFilters, Paginated, TicketTier, PingPoint, VolunteerRole, Assignee,
} from "@/lib/api/types";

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
  const { items, meta } = await apiList<Gadaring>(`/gadarings${qs(filters)}`);
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? filters.page ?? 1,
    perPage: meta?.perPage ?? filters.perPage ?? 20,
  };
}

export async function getTrending(filters: GadaringFilters = {}): Promise<Gadaring[]> {
  return asArray<Gadaring>(await apiFetch<unknown>(`/gadarings/trending${qs(filters)}`));
}

export async function getSponsored(filters: GadaringFilters = {}): Promise<Gadaring[]> {
  return asArray<Gadaring>(await apiFetch<unknown>(`/gadarings/sponsored${qs(filters)}`));
}

/** Returns null on 403/404 (missing or private) so callers can notFound(). */
export async function getGadaring(id: string): Promise<Gadaring | null> {
  try {
    return await apiFetch<Gadaring>(`/gadarings/${id}`);
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

// Sub-resources are supplementary — degrade to empty on failure so the detail
// page still renders with empty states.
export async function getTickets(id: string): Promise<TicketTier[]> {
  try {
    return asArray<TicketTier>(await apiFetch<unknown>(`/gadarings/${id}/tickets`));
  } catch {
    return [];
  }
}

export async function getVolunteerConfig(id: string): Promise<VolunteerRole[]> {
  try {
    const data = await apiFetch<unknown>(`/gadarings/${id}/volunteer-config`);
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
    return asArray<PingPoint>(await apiFetch<unknown>(`/gadarings/${id}/ping-points`));
  } catch {
    return [];
  }
}

export async function getAssignees(id: string): Promise<Assignee[]> {
  try {
    return asArray<Assignee>(await apiFetch<unknown>(`/gadarings/${id}/assignees`));
  } catch {
    return [];
  }
}
