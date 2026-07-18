"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw, BarChart3, Plus, Send } from "lucide-react";
import type { ChatMessage, Poll, PollResults, CreatePollDto } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Spinner } from "@/components/ui/Spinner";
import { EmptyState } from "@/components/ui/EmptyState";
import { useUser } from "@/app/(app)/user-context";
import { respondPollAction } from "@/lib/chat/actions";
import { cn } from "@/lib/utils";

const POLL_INTERVAL_MS = 8000;

export function ChatThread({
  title, avatarUrl, queryKey, loadMessages, onCreatePoll, onSend,
}: {
  title: string;
  avatarUrl?: string | null; // optional header avatar (e.g. a DM recipient)
  queryKey: unknown[];
  loadMessages: () => Promise<ChatMessage[]>;
  onCreatePoll?: (dto: CreatePollDto) => Promise<{ ok: boolean; poll?: Poll; error?: string }>;
  onSend?: (content: string) => Promise<{ ok: boolean; error?: string }>;
}) {
  const me = useUser();
  // Light polling stands in for real-time until the socket lands (realtimeEnabled=false).
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey,
    queryFn: loadMessages,
    refetchInterval: POLL_INTERVAL_MS,
    refetchOnWindowFocus: true,
  });

  // Polls created this session (no "list polls" endpoint exists to fetch history).
  const [sessionPolls, setSessionPolls] = useState<Poll[]>([]);

  const messages = [...(data ?? [])].sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          {avatarUrl && (
            // eslint-disable-next-line @next/next/no-img-element -- signed R2 URL, not an optimisable asset
            <img src={avatarUrl} alt="" className="h-7 w-7 shrink-0 rounded-full object-cover" />
          )}
          <h2 className="truncate text-sm font-semibold text-ink">{title}</h2>
        </div>
        <button onClick={() => refetch()} className="inline-flex shrink-0 items-center gap-1 text-xs text-muted hover:text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40 rounded" aria-label="Refresh messages">
          {isFetching ? <Spinner className="h-3.5 w-3.5" /> : <RefreshCw className="h-3.5 w-3.5" />} Refresh
        </button>
      </div>

      <Card className="max-h-[420px] min-h-[200px] space-y-3 overflow-y-auto p-4">
        {isLoading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : isError ? (
          <p className="py-8 text-center text-sm text-coral-ink">Couldn&apos;t load messages.</p>
        ) : messages.length === 0 ? (
          <EmptyState title="No messages yet" description="Messages will appear here." />
        ) : (
          messages.map((m) => {
            const mine = m.senderId === me.id || m.sender?.id === me.id;
            return (
              <div key={m.id} className={cn("flex items-end gap-2", mine ? "justify-end" : "justify-start")}>
                {!mine && <MessageAvatar url={m.senderAvatarUrl} name={m.sender?.displayName} />}
                <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2 text-sm", mine ? "bg-brand text-white" : "bg-hairline text-ink")}>
                  {!mine && m.sender?.displayName && <p className="mb-0.5 text-xs font-medium text-muted">{m.sender.displayName}</p>}
                  {m.type === "POLL" ? <span className="italic opacity-90">📊 {m.content || "Poll"}</span> : m.content}
                </div>
              </div>
            );
          })
        )}
      </Card>

      {/* Session polls (created here) */}
      {sessionPolls.map((p) => <PollCard key={p.id} poll={p} />)}

      {/* Poll creation */}
      {onCreatePoll && <PollComposer onCreatePoll={onCreatePoll} onCreated={(poll) => setSessionPolls((ps) => [...ps, poll])} />}

      {/* Message composer — refetches on success so the new message shows now. */}
      {onSend && <MessageComposer onSend={onSend} onSent={() => refetch()} />}
    </div>
  );
}

function MessageAvatar({ url, name }: { url?: string | null; name?: string | null }) {
  const initial = (name?.trim() || "?").charAt(0).toUpperCase();
  if (url) {
    // eslint-disable-next-line @next/next/no-img-element -- signed R2 URL, not an optimisable asset
    return <img src={url} alt="" className="h-7 w-7 shrink-0 rounded-full object-cover" />;
  }
  return <div className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-hairline text-xs font-semibold text-muted">{initial}</div>;
}

function MessageComposer({ onSend, onSent }: { onSend: (content: string) => Promise<{ ok: boolean; error?: string }>; onSent: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const content = text.trim();
    if (!content || busy) return;
    setBusy(true);
    setError(null);
    const res = await onSend(content);
    setBusy(false);
    if (res.ok) { setText(""); onSent(); }
    else setError(res.error ?? "Couldn't send. Please try again.");
  }

  return (
    <form
      className="space-y-1.5"
      onSubmit={(e) => { e.preventDefault(); void submit(); }}
    >
      <div className="flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          aria-label="Message"
          maxLength={2000}
          className="h-11 w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30"
        />
        <Button type="submit" size="sm" disabled={busy || !text.trim()} aria-label="Send message">
          <Send className="h-4 w-4" /> {busy ? "Sending…" : "Send"}
        </Button>
      </div>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
    </form>
  );
}

function PollComposer({ onCreatePoll, onCreated }: { onCreatePoll: (dto: CreatePollDto) => Promise<{ ok: boolean; poll?: Poll; error?: string }>; onCreated: (poll: Poll) => void }) {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [optionsText, setOptionsText] = useState("");
  const [allowMultiple, setAllowMultiple] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const inputClass = "h-10 w-full rounded-[10px] border border-hairline-strong bg-surface px-3 text-sm text-ink outline-none focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

  async function submit() {
    setError(null);
    const options = optionsText.split("\n").map((s) => s.trim()).filter(Boolean);
    if (question.trim().length < 1) { setError("Add a question."); return; }
    if (options.length < 2) { setError("Add at least two options (one per line)."); return; }
    setBusy(true);
    const res = await onCreatePoll({ question: question.trim(), options, allowMultiple });
    setBusy(false);
    if (res.ok && res.poll) { onCreated(res.poll); setOpen(false); setQuestion(""); setOptionsText(""); setAllowMultiple(false); }
    else setError(res.error ?? "Couldn't create poll.");
  }

  if (!open) {
    return <Button variant="secondary" size="sm" onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New poll</Button>;
  }

  return (
    <Card className="space-y-3 p-4">
      <input className={inputClass} placeholder="Poll question" value={question} onChange={(e) => setQuestion(e.target.value)} aria-label="Poll question" />
      <textarea className={`${inputClass} h-auto resize-y py-2`} rows={3} placeholder="One option per line" value={optionsText} onChange={(e) => setOptionsText(e.target.value)} aria-label="Poll options" />
      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" checked={allowMultiple} onChange={(e) => setAllowMultiple(e.target.checked)} /> Allow multiple selections
      </label>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={submit} disabled={busy}>{busy ? "Creating…" : "Create poll"}</Button>
        <Button size="sm" variant="ghost" onClick={() => setOpen(false)} disabled={busy}>Cancel</Button>
      </div>
    </Card>
  );
}

function PollCard({ poll }: { poll: Poll }) {
  const [results, setResults] = useState<PollResults | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function vote(optionValue: string) {
    setError(null);
    setBusy(true);
    const res = await respondPollAction(poll.id, [optionValue]);
    setBusy(false);
    if (res.ok) setResults(res.results);
    else setError(res.error);
  }

  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-center gap-2">
        <BarChart3 className="h-4 w-4 text-volunteering-ink" aria-hidden />
        <h3 className="font-semibold text-ink">{poll.question}</h3>
      </div>
      <div className="space-y-2">
        {poll.options.map((opt, i) => {
          const value = opt.id ?? opt.text;
          const res = results?.options.find((o) => (o.id ?? o.text) === value);
          return (
            <button
              key={value + i}
              onClick={() => vote(value)}
              disabled={busy}
              className="flex w-full items-center justify-between rounded-[10px] border border-hairline-strong px-3 py-2 text-sm text-ink outline-none transition-colors hover:border-brand focus-visible:ring-2 focus-visible:ring-brand/40 disabled:opacity-60"
            >
              <span>{opt.text}</span>
              {res?.votes !== undefined && <span className="text-xs text-muted">{res.votes} votes</span>}
            </button>
          );
        })}
      </div>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
    </Card>
  );
}
