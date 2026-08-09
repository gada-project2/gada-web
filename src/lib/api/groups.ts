import "server-only";
import { apiFetch, apiList, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  Group, GroupSummary, GroupMember, GroupFilters,
  CreateGroupDto, UpdateGroupDto, UpdateMemberRoleDto,
  Paginated, Gadaring,
} from "@/lib/api/types";

async function token() {
  return (await getTokens()).accessToken;
}
const enc = encodeURIComponent;

// Build a query string from defined filter values only (mirrors gadarings.ts).
function qs(filters: GroupFilters): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) {
    if (v === undefined || v === null || v === "") continue;
    p.set(k, String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}

// ── Directory ─────────────────────────────────────────────────────────────
// GET /groups is fully public (no guard at all) — no token needed.
export async function listGroups(filters: GroupFilters = {}): Promise<Paginated<GroupSummary>> {
  const { items, meta } = await apiList<GroupSummary>(`/groups${qs(filters)}`);
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? filters.page ?? 1,
    perPage: meta?.perPage ?? filters.perPage ?? 20,
  };
}

// GET /groups/my requires auth (JwtGuard).
export async function listMyGroups(filters: GroupFilters = {}): Promise<Paginated<GroupSummary>> {
  const { items, meta } = await apiList<GroupSummary>(`/groups/my${qs(filters)}`, { token: await token() });
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? filters.page ?? 1,
    perPage: meta?.perPage ?? filters.perPage ?? 20,
  };
}

export async function createGroup(dto: CreateGroupDto): Promise<Group> {
  return apiFetch<Group>(`/groups`, { method: "POST", body: dto, token: await token() });
}

/**
 * GET /groups/:id uses OptionalJwtGuard — attach the token when the viewer is
 * logged in so myRole/isFollowing populate, but it still works anonymously.
 * Returns null on 404 (403 isn't possible here — the route has no ownership
 * check — but the guard is kept for consistency with every other detail read).
 */
export async function getGroup(id: string): Promise<Group | null> {
  try {
    return await apiFetch<Group>(`/groups/${enc(id)}`, { token: (await token()) ?? undefined });
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) return null;
    throw err;
  }
}

export async function updateGroup(id: string, dto: UpdateGroupDto): Promise<Group> {
  return apiFetch<Group>(`/groups/${enc(id)}`, { method: "PATCH", body: dto, token: await token() });
}

export async function deleteGroup(id: string): Promise<void> {
  await apiFetch(`/groups/${enc(id)}`, { method: "DELETE", token: await token() });
}

// ── Membership & following ───────────────────────────────────────────────
// NOTE: leave/unfollow are their OWN routes (/leave, /unfollow) — NOT a DELETE
// on /join or /follow. Verified against groups.controller.ts.
export async function joinGroup(id: string): Promise<{ joined: boolean; alreadyMember: boolean }> {
  return apiFetch(`/groups/${enc(id)}/join`, { method: "POST", token: await token() });
}

export async function leaveGroup(id: string): Promise<{ left: boolean }> {
  return apiFetch(`/groups/${enc(id)}/leave`, { method: "DELETE", token: await token() });
}

export async function followGroup(id: string): Promise<{ following: boolean }> {
  return apiFetch(`/groups/${enc(id)}/follow`, { method: "POST", token: await token() });
}

export async function unfollowGroup(id: string): Promise<{ following: boolean }> {
  return apiFetch(`/groups/${enc(id)}/unfollow`, { method: "DELETE", token: await token() });
}

// GET /groups/:id/members is public (no guard) — no token required, but
// harmless/consistent to omit one here since role visibility doesn't vary by viewer.
export async function listGroupMembers(id: string, filters: GroupFilters = {}): Promise<Paginated<GroupMember>> {
  const { items, meta } = await apiList<GroupMember>(`/groups/${enc(id)}/members${qs(filters)}`);
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? filters.page ?? 1,
    perPage: meta?.perPage ?? filters.perPage ?? 20,
  };
}

export async function updateGroupMemberRole(id: string, userId: string, dto: UpdateMemberRoleDto): Promise<GroupMember> {
  return apiFetch<GroupMember>(`/groups/${enc(id)}/members/${enc(userId)}`, {
    method: "PATCH", body: dto, token: await token(),
  });
}

export async function removeGroupMember(id: string, userId: string): Promise<{ removed: boolean }> {
  return apiFetch(`/groups/${enc(id)}/members/${enc(userId)}`, { method: "DELETE", token: await token() });
}

// ── Group events ──────────────────────────────────────────────────────────
// GET /groups/:id/events uses OptionalJwtGuard (respects MEMBERS_ONLY visibility
// for the requester) — attach the token opportunistically.
export async function listGroupEvents(id: string, filters: GroupFilters = {}): Promise<Paginated<Gadaring>> {
  const { items, meta } = await apiList<Gadaring>(`/groups/${enc(id)}/events${qs(filters)}`, {
    token: (await token()) ?? undefined,
  });
  return {
    items,
    total: meta?.total ?? items.length,
    page: meta?.page ?? filters.page ?? 1,
    perPage: meta?.perPage ?? filters.perPage ?? 20,
  };
}
