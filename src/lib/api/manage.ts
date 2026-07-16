import "server-only";
import { apiFetch, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  Gadaring, GadaringFilters, TicketTier, PingPoint, Assignee, VolunteerRole,
  CreateGadaringDto, UpdateGadaringDto, CreateTicketDto, UpdateTicketDto,
  CreatePingPointDto, CreateAssigneeDto,
} from "@/lib/api/types";

// All management calls are authenticated and server-side. Ownership is enforced
// by the backend — callers should surface 403s cleanly.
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

// ── Gadaring lifecycle ──────────────────────────────────────────────────────
export async function createGadaring(dto: CreateGadaringDto): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/events`, { method: "POST", body: dto, token: await token() });
}

export async function updateGadaring(id: string, dto: UpdateGadaringDto): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/events/${enc(id)}`, { method: "PATCH", body: dto, token: await token() });
}

export async function publishGadaring(id: string): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/events/${enc(id)}/publish`, { method: "POST", token: await token() });
}

export async function cancelGadaring(id: string): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/events/${enc(id)}/cancel`, { method: "POST", token: await token() });
}

// Repeat takes a full CreateGadaringDto (typically the original event with new dates).
export async function repeatGadaring(id: string, dto: CreateGadaringDto): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/events/${enc(id)}/repeat`, { method: "POST", body: dto, token: await token() });
}

export async function listMyGadarings(filters: GadaringFilters = {}): Promise<Gadaring[]> {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  }
  const q = p.toString();
  return asArray<Gadaring>(await apiFetch<unknown>(`/events/my${q ? `?${q}` : ""}`, { token: await token() }));
}

// ── Manage-context reads (authenticated) ────────────────────────────────────
// Owner's view: sends the token so the backend returns the event regardless of
// status (DRAFT/PUBLISHED/…). Mirrors the tokenless public reads in gadarings.ts
// (getGadaring/getTickets/getPingPoints/getVolunteerConfig), which stay anonymous
// for discover/public pages. Same convention as listAssignees ↔ getAssignees.
export async function getMyGadaring(id: string): Promise<Gadaring | null> {
  try {
    return await apiFetch<Gadaring>(`/events/${enc(id)}`, { token: await token() });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

export async function getMyTickets(id: string): Promise<TicketTier[]> {
  try {
    return asArray<TicketTier>(await apiFetch<unknown>(`/events/${enc(id)}/tickets`, { token: await token() }));
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return [];
    throw err;
  }
}

export async function getMyPingPoints(id: string): Promise<PingPoint[]> {
  try {
    return asArray<PingPoint>(await apiFetch<unknown>(`/events/${enc(id)}/ping-points`, { token: await token() }));
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return [];
    throw err;
  }
}

export async function getMyVolunteerConfig(id: string): Promise<VolunteerRole[]> {
  try {
    const data = await apiFetch<unknown>(`/events/${enc(id)}/volunteer-config`, { token: await token() });
    if (data && typeof data === "object" && Array.isArray((data as { roles?: unknown }).roles)) {
      return (data as { roles: VolunteerRole[] }).roles;
    }
    return asArray<VolunteerRole>(data);
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return [];
    throw err;
  }
}

// ── Ticket tiers ────────────────────────────────────────────────────────────
export async function createTicketTier(gadaringId: string, dto: CreateTicketDto): Promise<TicketTier> {
  return apiFetch<TicketTier>(`/events/${enc(gadaringId)}/tickets`, { method: "POST", body: dto, token: await token() });
}

export async function updateTicketTier(gadaringId: string, ticketId: string, dto: UpdateTicketDto): Promise<TicketTier> {
  return apiFetch<TicketTier>(`/events/${enc(gadaringId)}/tickets/${enc(ticketId)}`, { method: "PATCH", body: dto, token: await token() });
}

export async function deleteTicketTier(gadaringId: string, ticketId: string): Promise<void> {
  await apiFetch(`/events/${enc(gadaringId)}/tickets/${enc(ticketId)}`, { method: "DELETE", token: await token() });
}

// ── Ping points (no PATCH in the spec — add/delete only) ────────────────────
export async function addPingPoint(gadaringId: string, dto: CreatePingPointDto): Promise<PingPoint> {
  return apiFetch<PingPoint>(`/events/${enc(gadaringId)}/ping-points`, { method: "POST", body: dto, token: await token() });
}

export async function deletePingPoint(gadaringId: string, ppId: string): Promise<void> {
  await apiFetch(`/events/${enc(gadaringId)}/ping-points/${enc(ppId)}`, { method: "DELETE", token: await token() });
}

// ── Assignees (no PATCH in the spec — add/delete only) ──────────────────────
export async function listAssignees(gadaringId: string): Promise<Assignee[]> {
  try {
    return asArray<Assignee>(await apiFetch<unknown>(`/events/${enc(gadaringId)}/assignees`, { token: await token() }));
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return [];
    throw err;
  }
}

export async function addAssignee(gadaringId: string, dto: CreateAssigneeDto): Promise<Assignee> {
  return apiFetch<Assignee>(`/events/${enc(gadaringId)}/assignees`, { method: "POST", body: dto, token: await token() });
}

export async function removeAssignee(gadaringId: string, assigneeId: string): Promise<void> {
  await apiFetch(`/events/${enc(gadaringId)}/assignees/${enc(assigneeId)}`, { method: "DELETE", token: await token() });
}

// NOTE: convener verification lives in the account API — see `verifyConvener`
// in src/lib/api/account.ts (POST /users/me/convener/verify, NIN + DOB → unlocks
// canConvene). Creation is gated on canConvene; a 403 surfaces HostingNotEnabled,
// which now renders the verification form as the path forward.
