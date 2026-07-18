import "server-only";
import { apiFetch } from "@/lib/api/client";
import { getTokens } from "@/lib/auth/session";
import { resolveMediaUrl } from "@/lib/api/storage";
import type { ChatMessage, DmThread, Poll, PollResults, CreatePollDto, SendMessageDto, ChatHistoryPage, UserRef } from "@/lib/api/types";

// Text send is REST after all: POST /events/:id/chat, /circles/:id/messages,
// /chat/direct/:userId (see send* below). History is still fetched over REST and
// refreshed by light polling until a realtime socket lands (src/lib/realtime/).

async function token() {
  return (await getTokens()).accessToken;
}
const enc = encodeURIComponent;

// Message lists come back double-wrapped: apiFetch unwraps the outer envelope,
// leaving { data: [...messages], hasMore, participants? }. So the list lives
// under `.data` here — check that first; keep `.items` as a fallback for any
// other endpoint shape.
function asArray<T>(input: unknown): T[] {
  if (Array.isArray(input)) return input as T[];
  if (input && typeof input === "object") {
    const obj = input as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (Array.isArray(obj.items)) return obj.items as T[];
  }
  return [];
}

// The paginated wrapper carries `hasMore`; default false when absent.
function hasMoreOf(input: unknown): boolean {
  return !!(input && typeof input === "object" && (input as { hasMore?: unknown }).hasMore);
}

// Resolve each message's sender avatar (private R2 key → signed URL) once per
// distinct photoKey, so a thread of N messages costs only U presigns (U =
// unique senders), not N. Client components can't presign, so we do it here.
async function withSenderAvatars(messages: ChatMessage[]): Promise<ChatMessage[]> {
  const keys = [...new Set(messages.map((m) => m.sender?.photoKey).filter((k): k is string => !!k))];
  if (keys.length === 0) return messages;
  const resolved = new Map(
    await Promise.all(keys.map(async (k) => [k, await resolveMediaUrl(k)] as const)),
  );
  return messages.map((m) => {
    const key = m.sender?.photoKey;
    return key ? { ...m, senderAvatarUrl: resolved.get(key) ?? null } : m;
  });
}

// ── History reads (paginated server-side) ───────────────────────────────────
// Each returns { messages, hasMore } so future "load more" work has the flag —
// it's no longer silently dropped.
async function history(payload: unknown): Promise<ChatHistoryPage> {
  return { messages: await withSenderAvatars(asArray<ChatMessage>(payload)), hasMore: hasMoreOf(payload) };
}

export async function getCircleMessages(circleId: string): Promise<ChatHistoryPage> {
  return history(await apiFetch<unknown>(`/circles/${enc(circleId)}/messages`, { token: await token() }));
}

export async function getGadaringChat(gadaringId: string): Promise<ChatHistoryPage> {
  return history(await apiFetch<unknown>(`/events/${enc(gadaringId)}/chat`, { token: await token() }));
}

export async function getDirectThreads(): Promise<DmThread[]> {
  return asArray<DmThread>(await apiFetch<unknown>(`/chat/direct`, { token: await token() }));
}

export async function getDirectThread(userId: string): Promise<ChatHistoryPage> {
  return history(await apiFetch<unknown>(`/chat/direct/${enc(userId)}`, { token: await token() }));
}

// The DM thread payload also carries both participants' identities — used to
// label the thread header. Returns [] if absent (e.g. a brand-new thread).
export async function getDirectThreadParticipants(userId: string): Promise<UserRef[]> {
  const payload = await apiFetch<{ participants?: UserRef[] }>(`/chat/direct/${enc(userId)}`, { token: await token() });
  return Array.isArray(payload?.participants) ? payload.participants : [];
}

// ── Text send (REST) ────────────────────────────────────────────────────────
export async function sendCircleMessage(circleId: string, content: string): Promise<ChatMessage> {
  const body: SendMessageDto = { content, type: "TEXT" };
  return apiFetch<ChatMessage>(`/circles/${enc(circleId)}/messages`, { method: "POST", body, token: await token() });
}

export async function sendGadaringMessage(gadaringId: string, content: string): Promise<ChatMessage> {
  const body: SendMessageDto = { content, type: "TEXT" };
  return apiFetch<ChatMessage>(`/events/${enc(gadaringId)}/chat`, { method: "POST", body, token: await token() });
}

export async function sendDirectMessage(userId: string, content: string): Promise<ChatMessage> {
  const body: SendMessageDto = { content, type: "TEXT" };
  return apiFetch<ChatMessage>(`/chat/direct/${enc(userId)}`, { method: "POST", body, token: await token() });
}

// ── Polls (the only writable chat surface in REST) ──────────────────────────
export async function createCirclePoll(circleId: string, dto: CreatePollDto): Promise<Poll> {
  return apiFetch<Poll>(`/circles/${enc(circleId)}/polls`, { method: "POST", body: dto, token: await token() });
}

export async function createGadaringPoll(gadaringId: string, dto: CreatePollDto): Promise<Poll> {
  return apiFetch<Poll>(`/events/${enc(gadaringId)}/chat/polls`, { method: "POST", body: dto, token: await token() });
}

export async function respondToPoll(pollId: string, selectedOptions: string[]): Promise<void> {
  await apiFetch(`/polls/${enc(pollId)}/respond`, { method: "POST", body: { selectedOptions }, token: await token() });
}

export async function getPollResults(pollId: string): Promise<PollResults> {
  return apiFetch<PollResults>(`/polls/${enc(pollId)}/results`, { token: await token() });
}
