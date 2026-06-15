import "server-only";
import { apiFetch, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  VolunteerRole, VolunteerApplication, VolunteerConfig,
  CreateVolunteerRoleDto, UpdateVolunteerRoleDto, ApplyVolunteerDto, ReviewApplicationDto,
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

// Config (roles). Public read also available via gadarings.getVolunteerConfig.
export async function getVolunteerConfig(gadaringId: string): Promise<VolunteerConfig> {
  try {
    const data = await apiFetch<unknown>(`/gadarings/${enc(gadaringId)}/volunteer-config`, { token: await token() });
    if (data && typeof data === "object" && Array.isArray((data as { roles?: unknown }).roles)) {
      return data as VolunteerConfig;
    }
    return { roles: asArray<VolunteerRole>(data) };
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return { roles: [] };
    throw err;
  }
}

export async function initVolunteerConfig(gadaringId: string): Promise<void> {
  await apiFetch(`/gadarings/${enc(gadaringId)}/volunteer-config`, { method: "POST", token: await token() });
}

export async function createVolunteerRole(gadaringId: string, dto: CreateVolunteerRoleDto): Promise<VolunteerRole> {
  return apiFetch<VolunteerRole>(`/gadarings/${enc(gadaringId)}/volunteer-config/roles`, { method: "POST", body: dto, token: await token() });
}

export async function updateVolunteerRole(gadaringId: string, roleId: string, dto: UpdateVolunteerRoleDto): Promise<VolunteerRole> {
  return apiFetch<VolunteerRole>(`/gadarings/${enc(gadaringId)}/volunteer-config/roles/${enc(roleId)}`, { method: "PATCH", body: dto, token: await token() });
}

export async function deleteVolunteerRole(gadaringId: string, roleId: string): Promise<void> {
  await apiFetch(`/gadarings/${enc(gadaringId)}/volunteer-config/roles/${enc(roleId)}`, { method: "DELETE", token: await token() });
}

export async function applyVolunteer(gadaringId: string, dto: ApplyVolunteerDto): Promise<VolunteerApplication> {
  return apiFetch<VolunteerApplication>(`/gadarings/${enc(gadaringId)}/volunteers/apply`, { method: "POST", body: dto, token: await token() });
}

export async function listApplications(
  gadaringId: string,
  filters: { status?: string; roleId?: string } = {},
): Promise<VolunteerApplication[]> {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(filters)) if (v) p.set(k, String(v));
  const q = p.toString();
  return asArray<VolunteerApplication>(
    await apiFetch<unknown>(`/gadarings/${enc(gadaringId)}/volunteers/applications${q ? `?${q}` : ""}`, { token: await token() }),
  );
}

export async function reviewApplication(gadaringId: string, appId: string, dto: ReviewApplicationDto): Promise<VolunteerApplication> {
  return apiFetch<VolunteerApplication>(`/gadarings/${enc(gadaringId)}/volunteers/applications/${enc(appId)}`, { method: "PATCH", body: dto, token: await token() });
}

export async function myApplications(): Promise<VolunteerApplication[]> {
  return asArray<VolunteerApplication>(await apiFetch<unknown>(`/volunteers/my-applications`, { token: await token() }));
}
