import "server-only";
import { apiFetch, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  Gadaring, GadaringFilters, TicketTier, PingPoint, Assignee,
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
  return apiFetch<Gadaring>(`/gadarings`, { method: "POST", body: dto, token: await token() });
}

export async function updateGadaring(id: string, dto: UpdateGadaringDto): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/gadarings/${enc(id)}`, { method: "PATCH", body: dto, token: await token() });
}

export async function publishGadaring(id: string): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/gadarings/${enc(id)}/publish`, { method: "POST", token: await token() });
}

export async function cancelGadaring(id: string): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/gadarings/${enc(id)}/cancel`, { method: "POST", token: await token() });
}

// Repeat takes a full CreateGadaringDto (typically the original event with new dates).
export async function repeatGadaring(id: string, dto: CreateGadaringDto): Promise<Gadaring> {
  return apiFetch<Gadaring>(`/gadarings/${enc(id)}/repeat`, { method: "POST", body: dto, token: await token() });
}

export async function listMyGadarings(filters: GadaringFilters = {}): Promise<Gadaring[]> {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  }
  const q = p.toString();
  return asArray<Gadaring>(await apiFetch<unknown>(`/gadarings/my${q ? `?${q}` : ""}`, { token: await token() }));
}

// ── Ticket tiers ────────────────────────────────────────────────────────────
export async function createTicketTier(gadaringId: string, dto: CreateTicketDto): Promise<TicketTier> {
  return apiFetch<TicketTier>(`/gadarings/${enc(gadaringId)}/tickets`, { method: "POST", body: dto, token: await token() });
}

export async function updateTicketTier(gadaringId: string, ticketId: string, dto: UpdateTicketDto): Promise<TicketTier> {
  return apiFetch<TicketTier>(`/gadarings/${enc(gadaringId)}/tickets/${enc(ticketId)}`, { method: "PATCH", body: dto, token: await token() });
}

export async function deleteTicketTier(gadaringId: string, ticketId: string): Promise<void> {
  await apiFetch(`/gadarings/${enc(gadaringId)}/tickets/${enc(ticketId)}`, { method: "DELETE", token: await token() });
}

// ── Ping points (no PATCH in the spec — add/delete only) ────────────────────
export async function addPingPoint(gadaringId: string, dto: CreatePingPointDto): Promise<PingPoint> {
  return apiFetch<PingPoint>(`/gadarings/${enc(gadaringId)}/ping-points`, { method: "POST", body: dto, token: await token() });
}

export async function deletePingPoint(gadaringId: string, ppId: string): Promise<void> {
  await apiFetch(`/gadarings/${enc(gadaringId)}/ping-points/${enc(ppId)}`, { method: "DELETE", token: await token() });
}

// ── Assignees (no PATCH in the spec — add/delete only) ──────────────────────
export async function listAssignees(gadaringId: string): Promise<Assignee[]> {
  try {
    return asArray<Assignee>(await apiFetch<unknown>(`/gadarings/${enc(gadaringId)}/assignees`, { token: await token() }));
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return [];
    throw err;
  }
}

export async function addAssignee(gadaringId: string, dto: CreateAssigneeDto): Promise<Assignee> {
  return apiFetch<Assignee>(`/gadarings/${enc(gadaringId)}/assignees`, { method: "POST", body: dto, token: await token() });
}

export async function removeAssignee(gadaringId: string, assigneeId: string): Promise<void> {
  await apiFetch(`/gadarings/${enc(gadaringId)}/assignees/${enc(assigneeId)}`, { method: "DELETE", token: await token() });
}

// NOTE: there is NO convener-verification endpoint in the live spec (only auth-OTP
// and payment verify exist). So we do not implement verifyConvener — creation is
// gated on capabilities.canConvene and a 403 surfaces an honest "hosting not
// enabled" state. See memory: convener-verification.
