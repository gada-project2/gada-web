import "server-only";
import { apiFetch, ApiError } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type { Circle, CreateCircleDto, UpdateCircleDto, ChatMessage } from "@/lib/api/types";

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
