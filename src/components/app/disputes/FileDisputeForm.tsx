"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Link2, TriangleAlert, AlertCircle } from "lucide-react";
import type { CreateDisputeDto, DisputeType } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { fileDisputeAction } from "@/lib/disputes/actions";
import { typeLabel } from "@/lib/disputes/status";
import { cn } from "@/lib/utils";

const SUBJECT_MIN = 5, SUBJECT_MAX = 150, DESC_MIN = 10, DESC_MAX = 2000;
const SELECTABLE_TYPES: DisputeType[] = ["PURCHASE", "PAYOUT", "VENDOR_BOOTH", "GENERAL"];

/** The anchor id each type requires (mirrors the backend REQUIRED_ANCHOR map).
 *  GENERAL needs none — used to block submit before a DISPUTE_ANCHOR_REQUIRED. */
const ANCHOR_FOR: Record<DisputeType, keyof CreateDisputeDto | null> = {
  PURCHASE: "purchaseId",
  PAYOUT: "eventPayoutId",
  VENDOR_BOOTH: "vendorBoothId",
  GENERAL: null,
};

const fieldClass =
  "w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

export type FileDisputeAnchors = {
  presetType?: DisputeType;
  purchaseId?: string;
  eventPayoutId?: string;
  vendorBoothId?: string;
  eventId?: string;
  anchorLabel?: string;
};

export function FileDisputeForm(anchors: FileDisputeAnchors) {
  const router = useRouter();
  const { purchaseId, eventPayoutId, vendorBoothId, eventId, anchorLabel } = anchors;

  // A type passed by an entry point locks the selector; opened without one (the
  // general "Report an issue" case) → the user picks, defaulting to GENERAL.
  const typeLocked = !!anchors.presetType;
  const [type, setType] = useState<DisputeType>(anchors.presetType ?? "GENERAL");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const anchorKey = ANCHOR_FOR[type];
  const anchorId =
    anchorKey === "purchaseId" ? purchaseId
    : anchorKey === "eventPayoutId" ? eventPayoutId
    : anchorKey === "vendorBoothId" ? vendorBoothId
    : null;
  // Selected type needs an anchor this page doesn't have → block submit
  // proactively rather than let the backend reject with DISPUTE_ANCHOR_REQUIRED.
  const missingAnchor = anchorKey != null && !anchorId;

  const subjectValid = subject.trim().length >= SUBJECT_MIN;
  const descValid = description.trim().length >= DESC_MIN;
  const canSubmit = subjectValid && descValid && !missingAnchor && !pending;

  function submit() {
    if (!canSubmit) return;
    setError(null);
    const input: CreateDisputeDto = {
      type,
      subject: subject.trim(),
      description: description.trim(),
      purchaseId,
      eventPayoutId,
      vendorBoothId,
      eventId,
    };
    startTransition(async () => {
      const res = await fileDisputeAction(input);
      if (res.ok) router.replace(`/disputes/${res.id}`);
      else setError(res.error);
    });
  }

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); submit(); }}>
      {anchorLabel && (
        <div className="flex items-center gap-2 rounded-[12px] border border-hairline bg-surface px-3.5 py-2.5 text-sm text-muted">
          <Link2 className="h-4 w-4 shrink-0 text-faint" aria-hidden />
          <span className="min-w-0 truncate">About: <span className="font-medium text-ink">{anchorLabel}</span></span>
        </div>
      )}

      {/* Type — locked to the entry point's context, or user-selectable. */}
      {typeLocked ? (
        <div className="space-y-1.5">
          <span className="block text-sm font-medium text-ink">Type</span>
          <Pill>{typeLabel(type)}</Pill>
        </div>
      ) : (
        <div className="space-y-2">
          <span className="block text-sm font-medium text-ink">What is this about?</span>
          <div className="flex flex-wrap gap-2">
            {SELECTABLE_TYPES.map((t) => {
              const active = t === type;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setType(t); setError(null); }}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
                    active ? "border-brand bg-brand text-white" : "border-hairline-strong bg-surface text-ink hover:bg-hairline/50",
                  )}
                >
                  {typeLabel(t)}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {missingAnchor && (
        <div className="flex gap-2 rounded-[12px] border border-invited/40 bg-invited-tint px-3.5 py-2.5 text-sm text-invited-ink">
          <TriangleAlert className="h-4 w-4 shrink-0" aria-hidden />
          <p>A {typeLabel(type)} report has to be started from the specific item — open it and choose “Report an issue”, or pick <strong>General</strong> here.</p>
        </div>
      )}

      <div className="space-y-1.5">
        <label htmlFor="dispute-subject" className="block text-sm font-medium text-ink">Subject</label>
        <input
          id="dispute-subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Briefly, what went wrong?"
          maxLength={SUBJECT_MAX}
          className={fieldClass}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="dispute-desc" className="block text-sm font-medium text-ink">Description</label>
        <textarea
          id="dispute-desc"
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Tell us what happened, with any details that help us look into it."
          maxLength={DESC_MAX}
          className={cn(fieldClass, "resize-y")}
        />
        <p className="text-xs text-faint">
          {description.trim().length < DESC_MIN ? `At least ${DESC_MIN} characters.` : `${description.trim().length}/${DESC_MAX}`}
        </p>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-[12px] border border-coral/40 bg-coral-tint px-3.5 py-2.5 text-sm text-coral-ink" role="alert">
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden />
          <p>{error}</p>
        </div>
      )}

      <Button type="submit" disabled={!canSubmit}>{pending ? "Submitting…" : "Submit report"}</Button>
    </form>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-brand/40 bg-brand-tint px-3 py-1 text-sm font-semibold text-brand-ink">
      {children}
    </span>
  );
}
