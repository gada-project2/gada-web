import "server-only";
import { apiFetch, apiList, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type { Circle, CreateCircleDto, UpdateCircleDto, ChatMessage, Gadaring, Paginated } from "@/lib/api/types";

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

export async function listCircles(): Promise<Circle[]> {
  return asArray<Circle>(await apiFetch<unknown>(`/circles`, { token: await token() }));
}

export async function createCircle(dto: CreateCircleDto): Promise<Circle> {
  return apiFetch<Circle>(`/circles`, { method: "POST", body: dto, token: await token() });
}

export async function getCircle(id: string): Promise<Circle | null> {
  try {
    return await apiFetch<Circle>(`/circles/${enc(id)}`, { token: await token() });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

export async function updateCircle(id: string, dto: UpdateCircleDto): Promise<Circle> {
  return apiFetch<Circle>(`/circles/${enc(id)}`, { method: "PATCH", body: dto, token: await token() });
}

export async function deleteCircle(id: string): Promise<void> {
  await apiFetch(`/circles/${enc(id)}`, { method: "DELETE", token: await token() });
}

export async function addCircleMember(id: string, userId: string): Promise<void> {
  await apiFetch(`/circles/${enc(id)}/members`, { method: "POST", body: { userId }, token: await token() });
}

export async function removeCircleMember(id: string, userId: string): Promise<void> {
  await apiFetch(`/circles/${enc(id)}/members/${enc(userId)}`, { method: "DELETE", token: await token() });
}

export async function leaveCircle(id: string): Promise<void> {
  await apiFetch(`/circles/${enc(id)}/leave`, { method: "DELETE", token: await token() });
}

export async function getCircleMedia(id: string): Promise<ChatMessage[]> {
  try {
    return asArray<ChatMessage>(await apiFetch<unknown>(`/circles/${enc(id)}/media`, { token: await token() }));
  } catch {
    return [];
  }
}

/**
 * GET /circles/:id/events — events tied to this circle (member-only; the whole
 * CirclesController sits behind JwtGuard, and the service additionally 403s
 * NOT_CIRCLE_MEMBER for a non-member). Returns the same event-summary shape as
 * GET /events (EventsService#summary), paginated the same way as
 * GET /groups/:id/events. Degrades to an empty page on failure (mirrors
 * getCircleMedia) so the detail page still renders if the caller somehow isn't
 * a member by the time this loads.
 */
export async function listCircleEvents(id: string, filters: { page?: number; perPage?: number } = {}): Promise<Paginated<Gadaring>> {
  const p = new URLSearchParams();
  if (filters.page) p.set("page", String(filters.page));
  if (filters.perPage) p.set("perPage", String(filters.perPage));
  const qs = p.toString() ? `?${p}` : "";
  try {
    const { items, meta } = await apiList<Gadaring>(`/circles/${enc(id)}/events${qs}`, { token: await token() });
    return {
      items,
      total: meta?.total ?? items.length,
      page: meta?.page ?? filters.page ?? 1,
      perPage: meta?.perPage ?? filters.perPage ?? 20,
    };
  } catch {
    return { items: [], total: 0, page: filters.page ?? 1, perPage: filters.perPage ?? 20 };
  }
}
