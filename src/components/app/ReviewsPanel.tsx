"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Star, MessageSquareReply, ChevronDown, ChevronLeft, ChevronRight, ShieldCheck } from "lucide-react";
import type { GadaringReview, GadaringReviewsPage, CreateReviewDto } from "@/lib/api/types";
import { StarRating } from "@/components/app/StarRating";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { submitReviewAction, replyToReviewAction, loadEventReviews } from "@/lib/reviews/actions";
import { cn, timeAgo } from "@/lib/utils";

const fieldClass =
  "w-full rounded-[12px] border border-hairline-strong bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/30";

type Props = {
  gadaringId: string;
  initial: GadaringReviewsPage;
  canReview: boolean;
  alreadyReviewed: boolean;
  isConvener: boolean;
  myPurchaseStatus?: string | null;
};

export function ReviewsPanel({ gadaringId, initial, canReview, alreadyReviewed, isConvener, myPurchaseStatus }: Props) {
  const summary = initial.summary;
  const [reviews, setReviews] = useState<GadaringReview[]>(initial.reviews);
  const [meta, setMeta] = useState(initial.meta);
  const [paging, startPaging] = useTransition();

  const totalPages = Math.max(1, Math.ceil(meta.total / meta.perPage));
  const avg = summary.avgOverall ?? 0;

  function goToPage(page: number) {
    if (page < 1 || page > totalPages || page === meta.page) return;
    startPaging(async () => {
      const next = await loadEventReviews(gadaringId, page);
      setReviews(next.reviews);
      setMeta(next.meta);
    });
  }

  return (
    <div className="space-y-6">
      {/* 1 · Summary */}
      {summary.total > 0 ? (
        <Card className="grid gap-5 p-5 sm:grid-cols-[auto_1fr] sm:items-center">
          <div className="flex flex-col items-center justify-center gap-1 sm:pr-5">
            <span className="text-4xl font-semibold text-ink">{avg.toFixed(1)}</span>
            <StarRating value={avg} size="sm" />
            <span className="text-xs text-faint">{summary.total} {summary.total === 1 ? "review" : "reviews"}</span>
          </div>
          <div className="space-y-1.5">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.distribution[String(star) as "1" | "2" | "3" | "4" | "5"] ?? 0;
              const pct = summary.total > 0 ? (count / summary.total) * 100 : 0;
              return (
                <div key={star} className="flex items-center gap-2 text-xs text-muted">
                  <span className="flex w-6 shrink-0 items-center gap-0.5 tabular-nums">
                    {star}<Star className="h-3 w-3 fill-invited text-invited" aria-hidden />
                  </span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-hairline">
                    <div className="h-full rounded-full bg-invited" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="w-6 shrink-0 text-right tabular-nums text-faint">{count}</span>
                </div>
              );
            })}
            <SubAverages summary={summary} />
          </div>
        </Card>
      ) : (
        <EmptyState icon={Star} title="No reviews yet" description="Be the first to review this gadaring after you attend." />
      )}

      {/* 2 · Write a review (or an explanatory note) */}
      {canReview && !alreadyReviewed ? (
        <WriteReview gadaringId={gadaringId} />
      ) : alreadyReviewed ? (
        <p className="flex items-center gap-2 rounded-[12px] bg-brand-tint px-3.5 py-2.5 text-sm text-brand-ink">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden /> Thanks — you&apos;ve reviewed this gadaring.
        </p>
      ) : myPurchaseStatus && myPurchaseStatus !== "CHECKED_IN" ? (
        <p className="rounded-[12px] bg-hairline/60 px-3.5 py-2.5 text-sm text-muted">
          You can leave a review once you&apos;ve checked in at the gadaring.
        </p>
      ) : null}

      {/* 3 · Review list */}
      {reviews.length > 0 && (
        <ul className={cn("space-y-3", paging && "opacity-60")}>
          {reviews.map((r) => (
            <ReviewItem key={r.id} gadaringId={gadaringId} review={r} isConvener={isConvener} />
          ))}
        </ul>
      )}

      {/* 4 · Pagination */}
      {totalPages > 1 && (
        <nav className="flex items-center justify-between pt-1 text-sm" aria-label="Reviews pagination">
          <button
            type="button"
            onClick={() => goToPage(meta.page - 1)}
            disabled={meta.page <= 1 || paging}
            className="inline-flex items-center gap-1 font-medium text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/40 rounded disabled:text-faint disabled:no-underline"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
          </button>
          <span className="text-muted">Page {meta.page} of {totalPages}</span>
          <button
            type="button"
            onClick={() => goToPage(meta.page + 1)}
            disabled={meta.page >= totalPages || paging}
            className="inline-flex items-center gap-1 font-medium text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/40 rounded disabled:text-faint disabled:no-underline"
          >
            Next <ChevronRight className="h-4 w-4" aria-hidden />
          </button>
        </nav>
      )}
    </div>
  );
}

function SubAverages({ summary }: { summary: GadaringReviewsPage["summary"] }) {
  const parts = [
    ["Organisation", summary.avgOrganisation],
    ["Venue", summary.avgVenue],
    ["Value", summary.avgValue],
    ["Safety", summary.avgSafety],
  ].filter(([, v]) => typeof v === "number") as [string, number][];
  if (parts.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-muted">
      {parts.map(([label, v]) => (
        <span key={label}>{label} <span className="font-medium text-ink">{v.toFixed(1)}</span></span>
      ))}
    </div>
  );
}

const SUB_FIELDS: { key: keyof CreateReviewDto; label: string }[] = [
  { key: "orgRating", label: "Organisation" },
  { key: "venueRating", label: "Venue" },
  { key: "valueRating", label: "Value for money" },
  { key: "safetyRating", label: "Safety" },
];

function WriteReview({ gadaringId }: { gadaringId: string }) {
  const router = useRouter();
  const [overall, setOverall] = useState(0);
  const [subs, setSubs] = useState<Record<string, number>>({});
  const [body, setBody] = useState("");
  const [anon, setAnon] = useState(false);
  const [showMore, setShowMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    if (overall < 1) { setError("Pick an overall rating first."); return; }
    const dto: CreateReviewDto = { overallRating: overall, isAnonymous: anon || undefined };
    for (const { key } of SUB_FIELDS) {
      const v = subs[key];
      if (v) (dto[key] as number) = v;
    }
    const text = body.trim();
    if (text) dto.body = text;
    startTransition(async () => {
      const res = await submitReviewAction(gadaringId, dto);
      if (res.ok) router.refresh();
      else setError(res.error);
    });
  }

  return (
    <Card className="space-y-4 p-5">
      <h3 className="font-semibold text-ink">Write a review</h3>

      <div className="space-y-1.5">
        <span className="block text-sm font-medium text-ink">Overall rating <span className="text-coral">*</span></span>
        <StarRating value={overall} onChange={setOverall} size="lg" label="Overall rating" />
      </div>

      <div>
        <button
          type="button"
          onClick={() => setShowMore((v) => !v)}
          aria-expanded={showMore}
          className="inline-flex items-center gap-1 text-sm font-medium text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/40 rounded"
        >
          <ChevronDown className={cn("h-4 w-4 transition-transform", showMore && "rotate-180")} aria-hidden />
          Rate more details (optional)
        </button>
        {showMore && (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {SUB_FIELDS.map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between gap-2">
                <span className="text-sm text-muted">{label}</span>
                <StarRating
                  value={subs[key] ?? 0}
                  onChange={(v) => setSubs((s) => ({ ...s, [key]: v }))}
                  size="sm"
                  label={label}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <label htmlFor="review-body" className="block text-sm font-medium text-ink">Your review (optional)</label>
        <textarea
          id="review-body"
          rows={3}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="What stood out about this gadaring?"
          className={cn(fieldClass, "resize-y")}
        />
      </div>

      <label className="flex items-center gap-2 text-sm text-muted">
        <input type="checkbox" checked={anon} onChange={(e) => setAnon(e.target.checked)} className="h-4 w-4 rounded border-hairline-strong accent-brand focus-visible:ring-2 focus-visible:ring-brand/40" />
        Post anonymously
      </label>

      {error && <p className="text-sm text-coral-ink" role="alert">{error}</p>}

      <Button onClick={submit} disabled={pending}>{pending ? "Posting…" : "Post review"}</Button>
    </Card>
  );
}

function ReviewItem({ gadaringId, review, isConvener }: { gadaringId: string; review: GadaringReview; isConvener: boolean }) {
  const anonymous = review.isAnonymous || !review.reviewer;
  const name = anonymous ? "Anonymous" : (review.reviewer?.displayName?.trim() || "Attendee");
  const initial = anonymous ? "?" : name.charAt(0).toUpperCase();

  const subs = [
    ["Org", review.orgRating],
    ["Venue", review.venueRating],
    ["Value", review.valueRating],
    ["Safety", review.safetyRating],
  ].filter(([, v]) => typeof v === "number") as [string, number][];

  return (
    <li>
      <Card className="space-y-3 p-4">
        <div className="flex items-center gap-3">
          <div className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold", anonymous ? "bg-hairline text-muted" : "bg-brand-tint text-brand-ink")}>
            {initial}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">{name}</p>
            <div className="flex items-center gap-2">
              <StarRating value={review.overallRating} size="sm" />
              <time dateTime={review.createdAt} suppressHydrationWarning className="text-xs text-faint">{timeAgo(review.createdAt)}</time>
            </div>
          </div>
        </div>

        {review.body && <p className="text-sm leading-relaxed text-muted">{review.body}</p>}

        {subs.length > 0 && (
          <p className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-faint">
            {subs.map(([label, v]) => <span key={label}>{label} {v}/5</span>)}
          </p>
        )}

        {/* Convener reply, nested below the review */}
        {review.convenerReply && (
          <div className="ml-4 border-l-2 border-brand/30 pl-3">
            <p className="text-xs font-medium text-brand-ink">Reply from the convener</p>
            <p className="mt-0.5 text-sm text-muted">{review.convenerReply}</p>
          </div>
        )}

        {isConvener && !review.convenerReply && <ReplyForm gadaringId={gadaringId} reviewId={review.id} />}
      </Card>
    </li>
  );
}

function ReplyForm({ gadaringId, reviewId }: { gadaringId: string; reviewId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reply, setReply] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    startTransition(async () => {
      const res = await replyToReviewAction(gadaringId, reviewId, reply);
      if (res.ok) { setOpen(false); setReply(""); router.refresh(); }
      else setError(res.error);
    });
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-ink outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand/40 rounded"
      >
        <MessageSquareReply className="h-4 w-4" aria-hidden /> Reply
      </button>
    );
  }

  return (
    <div className="space-y-2">
      <textarea
        rows={2}
        value={reply}
        onChange={(e) => setReply(e.target.value)}
        placeholder="Write a public reply…"
        aria-label="Convener reply"
        className={cn(fieldClass, "resize-y")}
      />
      {error && <p className="text-sm text-coral-ink" role="alert">{error}</p>}
      <div className="flex gap-2">
        <Button size="sm" onClick={submit} disabled={pending || !reply.trim()}>{pending ? "Posting…" : "Post reply"}</Button>
        <Button size="sm" variant="ghost" onClick={() => { setOpen(false); setError(null); }} disabled={pending}>Cancel</Button>
      </div>
    </div>
  );
}
