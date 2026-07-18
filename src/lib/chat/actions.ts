"use server";
import { ApiError } from "@/lib/api/client";
import {
  getCircleMessages, getGadaringChat, getDirectThread,
  createCirclePoll, createGadaringPoll, respondToPoll, getPollResults,
  sendCircleMessage, sendGadaringMessage, sendDirectMessage,
} from "@/lib/api/chat";
import type { ChatMessage, Poll, PollResults, CreatePollDto } from "@/lib/api/types";

type PollResult = { ok: true; poll: Poll } | { ok: false; error: string };
type SendResult = { ok: true } | { ok: false; error: string };

function fail(err: unknown): { ok: false; error: string } {
  if (err instanceof ApiError) {
    if (err.status === 403) return { ok: false, error: err.message || "You don't have permission to do that." };
    return { ok: false, error: err.message };
  }
  return { ok: false, error: "Something went wrong. Please try again." };
}

// ── History loaders (called by ChatThread's polling query) ──────────────────
// The getters now return { messages, hasMore }; ChatThread consumes a bare
// array, so hand it .messages (hasMore stays available on the API layer).
export async function loadCircleMessages(circleId: string): Promise<ChatMessage[]> {
  return (await getCircleMessages(circleId)).messages;
}
export async function loadGadaringChat(gadaringId: string): Promise<ChatMessage[]> {
  return (await getGadaringChat(gadaringId)).messages;
}
export async function loadDirectThread(userId: string): Promise<ChatMessage[]> {
  return (await getDirectThread(userId)).messages;
}

// ── Text send ───────────────────────────────────────────────────────────────
// Each returns a plain ok/error result; ChatThread refetches on success so the
// new message shows immediately (ahead of the next poll tick).
export async function sendCircleMessageAction(circleId: string, content: string): Promise<SendResult> {
  const text = content.trim();
  if (!text) return { ok: false, error: "Type a message first." };
  try { await sendCircleMessage(circleId, text); return { ok: true }; }
  catch (err) { return fail(err); }
}
export async function sendGadaringMessageAction(gadaringId: string, content: string): Promise<SendResult> {
  const text = content.trim();
  if (!text) return { ok: false, error: "Type a message first." };
  try { await sendGadaringMessage(gadaringId, text); return { ok: true }; }
  catch (err) { return fail(err); }
}
export async function sendDirectMessageAction(userId: string, content: string): Promise<SendResult> {
  const text = content.trim();
  if (!text) return { ok: false, error: "Type a message first." };
  try { await sendDirectMessage(userId, text); return { ok: true }; }
  catch (err) { return fail(err); }
}

// ── Polls (writable chat surface in REST) ───────────────────────────────────
export async function createCirclePollAction(circleId: string, dto: CreatePollDto): Promise<PollResult> {
  try {
    return { ok: true, poll: await createCirclePoll(circleId, dto) };
  } catch (err) { return fail(err); }
}
export async function createGadaringPollAction(gadaringId: string, dto: CreatePollDto): Promise<PollResult> {
  try {
    return { ok: true, poll: await createGadaringPoll(gadaringId, dto) };
  } catch (err) { return fail(err); }
}
export async function respondPollAction(pollId: string, selectedOptions: string[]): Promise<{ ok: true; results: PollResults } | { ok: false; error: string }> {
  try {
    await respondToPoll(pollId, selectedOptions);
    return { ok: true, results: await getPollResults(pollId) };
  } catch (err) { return fail(err); }
}
export async function loadPollResults(pollId: string): Promise<PollResults | null> {
  try {
    return await getPollResults(pollId);
  } catch {
    return null;
  }
}
