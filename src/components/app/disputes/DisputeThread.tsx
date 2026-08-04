"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { RefreshCw, Send, CheckCircle2, XCircle, Lock } from "lucide-react";
import type { DisputeDetail } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { Button } from "@/components/ui/Button";
import { Spinner } from "@/components/ui/Spinner";
import { loadDispute, postDisputeMessageAction } from "@/lib/disputes/actions";
import { statusMeta, isTerminal } from "@/lib/disputes/status";
import { cn } from "@/lib/utils";

const POLL_INTERVAL_MS = 8000;

/** A thread row for rendering. The synthetic opening row carries the dispute's
 *  original description so a freshly-filed dispute (0 messages) still reads as a
 *  conversation. `own` = the filer's own message (USER); support replies (ADMIN)
 *  are left-aligned and labelled "Support Team" — admin identity is never shown. */
type Row = { id: string; own: boolean; body: string };

export function DisputeThread({ id, initial }: { id: string; initial: DisputeDetail }) {
  // Poll for admin replies + status/resolution changes, mirroring ChatThread.
  const { data: dispute, refetch, isFetching } = useQuery({
    queryKey: ["dispute", id],
    queryFn: async () => (await loadDispute(id)) ?? initial,
    initialData: initial,
    refetchInterval: POLL_INTERVAL_MS,
    refetchOnWindowFocus: true,
  });

  const meta = statusMeta(dispute.status);
  const terminal = isTerminal(dispute.status);

  const rows: Row[] = [
    { id: `__opening_${dispute.id}`, own: true, body: dispute.description },
    ...dispute.messages.map((m) => ({ id: m.id, own: m.senderType === "USER", body: m.body })),
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-sm font-semibold text-ink">{dispute.subject}</h2>
          <Pill tone={meta.tone}>{meta.label}</Pill>
        </div>
        <button
          onClick={() => refetch()}
          className="inline-flex shrink-0 items-center gap-1 rounded text-xs text-muted outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-brand/40"
          aria-label="Refresh"
        >
          {isFetching ? <Spinner className="h-3.5 w-3.5" /> : <RefreshCw className="h-3.5 w-3.5" />} Refresh
        </button>
      </div>

      {/* Resolution — prominent on terminal disputes. */}
      {terminal && (
        <div
          className={cn(
            "flex gap-2.5 rounded-[12px] border px-4 py-3 text-sm",
            dispute.status === "RESOLVED" ? "border-brand/40 bg-brand-tint text-brand-ink" : "border-coral/40 bg-coral-tint text-coral-ink",
          )}
          role="status"
        >
          {dispute.status === "RESOLVED"
            ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            : <XCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />}
          <div className="min-w-0">
            <p className="font-semibold">{dispute.status === "RESOLVED" ? "Resolved" : "Closed"}</p>
            <p className="mt-0.5 leading-relaxed">
              {dispute.resolution ?? "This dispute has been closed. File a new one if you have a further issue."}
            </p>
          </div>
        </div>
      )}

      {/* Thread — mirrors ChatThread's bubble styling. */}
      <Card className="max-h-[460px] min-h-[200px] space-y-3 overflow-y-auto p-4">
        {rows.map((r) => (
          <div key={r.id} className={cn("flex items-end gap-2", r.own ? "justify-end" : "justify-start")}>
            <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2 text-sm", r.own ? "bg-brand text-white" : "bg-hairline text-ink")}>
              {!r.own && <p className="mb-0.5 text-xs font-medium text-muted">Support Team</p>}
              <p className="whitespace-pre-wrap break-words">{r.body}</p>
            </div>
          </div>
        ))}
      </Card>

      {/* Composer — hidden entirely on terminal disputes (proactive: the user
          can never attempt a send the backend would reject with DISPUTE_CLOSED). */}
      {terminal ? (
        <div className="flex items-center justify-center gap-2 rounded-[12px] border border-hairline bg-hairline/40 px-4 py-3 text-sm text-muted">
          <Lock className="h-4 w-4 shrink-0" aria-hidden /> This dispute is closed to new messages.
        </div>
      ) : (
        <Composer id={id} onSent={() => refetch()} />
      )}
    </div>
  );
}

function Composer({ id, onSent }: { id: string; onSent: () => void }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    const body = text.trim();
    if (!body || busy) return;
    setBusy(true);
    setError(null);
    const res = await postDisputeMessageAction(id, body);
    setBusy(false);
    if (res.ok) { setText(""); onSent(); }
    else setError(res.error);
  }

  return (
    <form className="space-y-1.5" onSubmit={(e) => { e.preventDefault(); void submit(); }}>
      <div className="flex items-center gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Message support…"
          aria-label="Message support"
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
