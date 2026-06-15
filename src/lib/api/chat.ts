import "server-only";
import { apiFetch } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import type { ChatMessage, DmThread, Poll, PollResults, CreatePollDto } from "@/lib/api/types";

// IMPORTANT: there is NO REST endpoint to SEND a text message — only GET history
// (below) and poll create/respond. Text sending is socket-only and deferred to
// src/lib/realtime/. See memory: chat-no-rest-send.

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

// ── History reads (paginated server-side) ───────────────────────────────────
export async function getCircleMessages(circleId: string): Promise<ChatMessage[]> {
  return asArray<ChatMessage>(await apiFetch<unknown>(`/circles/${enc(circleId)}/messages`, { token: await token() }));
}

export async function getGadaringChat(gadaringId: string): Promise<ChatMessage[]> {
  return asArray<ChatMessage>(await apiFetch<unknown>(`/gadarings/${enc(gadaringId)}/chat`, { token: await token() }));
}

export async function getDirectThreads(): Promise<DmThread[]> {
  return asArray<DmThread>(await apiFetch<unknown>(`/chat/direct`, { token: await token() }));
}

export async function getDirectThread(userId: string): Promise<ChatMessage[]> {
  return asArray<ChatMessage>(await apiFetch<unknown>(`/chat/direct/${enc(userId)}`, { token: await token() }));
}

// ── Polls (the only writable chat surface in REST) ──────────────────────────
export async function createCirclePoll(circleId: string, dto: CreatePollDto): Promise<Poll> {
  return apiFetch<Poll>(`/circles/${enc(circleId)}/polls`, { method: "POST", body: dto, token: await token() });
}

export async function createGadaringPoll(gadaringId: string, dto: CreatePollDto): Promise<Poll> {
  return apiFetch<Poll>(`/gadarings/${enc(gadaringId)}/chat/polls`, { method: "POST", body: dto, token: await token() });
}

export async function respondToPoll(pollId: string, selectedOptions: string[]): Promise<void> {
  await apiFetch(`/polls/${enc(pollId)}/respond`, { method: "POST", body: { selectedOptions }, token: await token() });
}

export async function getPollResults(pollId: string): Promise<PollResults> {
  return apiFetch<PollResults>(`/polls/${enc(pollId)}/results`, { token: await token() });
}
