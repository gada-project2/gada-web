import "server-only";
import { apiFetch } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type {
  CurrentUser, UpdateProfileDto, IceContact, CreateIceContactDto,
  VolunteerProfile, UpdateVolunteerProfileDto, PrivacySettings, UpdatePrivacyDto,
  VerifyConvenerDto, VerifyConvenerResult,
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

// ── Profile ─────────────────────────────────────────────────────────────────
export async function getMe(): Promise<CurrentUser> {
  return apiFetch<CurrentUser>(`/users/me`, { token: await token() });
}

export async function updateProfile(dto: UpdateProfileDto): Promise<CurrentUser> {
  return apiFetch<CurrentUser>(`/users/me`, { method: "PATCH", body: dto, token: await token() });
}

export async function deleteAccount(): Promise<void> {
  await apiFetch(`/users/me`, { method: "DELETE", token: await token() });
}

// Verify identity (NIN + date of birth) to unlock the convener capability.
// On success the backend flips `canConvene` (and `ninVerified`) to true.
export async function verifyConvener(dto: VerifyConvenerDto): Promise<VerifyConvenerResult> {
  return apiFetch<VerifyConvenerResult>(`/users/me/convener/verify`, { method: "POST", body: dto, token: await token() });
}

// ── ICE contacts (max 3, enforced server-side) ──────────────────────────────
export async function listIceContacts(): Promise<IceContact[]> {
  return asArray<IceContact>(await apiFetch<unknown>(`/users/me/ice-contacts`, { token: await token() }));
}

export async function addIceContact(dto: CreateIceContactDto): Promise<IceContact> {
  return apiFetch<IceContact>(`/users/me/ice-contacts`, { method: "POST", body: dto, token: await token() });
}

export async function removeIceContact(contactId: string): Promise<void> {
  await apiFetch(`/users/me/ice-contacts/${enc(contactId)}`, { method: "DELETE", token: await token() });
}

// ── Volunteer profile ───────────────────────────────────────────────────────
export async function getVolunteerProfile(): Promise<VolunteerProfile> {
  try {
    return await apiFetch<VolunteerProfile>(`/users/me/volunteer-profile`, { token: await token() });
  } catch {
    return {};
  }
}

export async function upsertVolunteerProfile(dto: UpdateVolunteerProfileDto): Promise<VolunteerProfile> {
  return apiFetch<VolunteerProfile>(`/users/me/volunteer-profile`, { method: "PUT", body: dto, token: await token() });
}

// ── Privacy ─────────────────────────────────────────────────────────────────
export async function getPrivacy(): Promise<PrivacySettings> {
  try {
    return await apiFetch<PrivacySettings>(`/users/me/privacy`, { token: await token() });
  } catch {
    return {};
  }
}

export async function updatePrivacy(dto: UpdatePrivacyDto): Promise<PrivacySettings> {
  return apiFetch<PrivacySettings>(`/users/me/privacy`, { method: "PATCH", body: dto, token: await token() });
}
