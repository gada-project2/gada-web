"use client";
import { useState, useTransition } from "react";
import type { VolunteerApplication, VolunteerApplicationStatus } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Pill } from "@/components/ui/Pill";
import { EmptyState } from "@/components/ui/EmptyState";
import { reviewApplicationAction } from "@/lib/volunteers/actions";
import { cn } from "@/lib/utils";

const FILTERS: { key: "ALL" | VolunteerApplicationStatus; label: string }[] = [
  { key: "ALL", label: "All" },
  { key: "PENDING", label: "Pending" },
  { key: "APPROVED", label: "Approved" },
  { key: "REJECTED", label: "Rejected" },
];

function statusPill(status: VolunteerApplicationStatus) {
  if (status === "APPROVED") return <Pill tone="brand">Approved</Pill>;
  if (status === "REJECTED") return <Pill tone="coral">Rejected</Pill>;
  if (status === "SUSPENDED") return <Pill tone="coral">Suspended</Pill>;
  return <Pill tone="invited">Pending</Pill>;
}

export function VolunteerApplications({ gadaringId, applications }: { gadaringId: string; applications: VolunteerApplication[] }) {
  const [items, setItems] = useState(applications);
  const [filter, setFilter] = useState<"ALL" | VolunteerApplicationStatus>("ALL");

  const shown = filter === "ALL" ? items : items.filter((a) => a.status === filter);

  function setStatus(id: string, status: VolunteerApplicationStatus) {
    setItems((arr) => arr.map((a) => (a.id === id ? { ...a, status } : a)));
  }

  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold text-ink">Applications</h2>
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-brand/40",
              filter === f.key ? "border-brand bg-brand-tint text-brand-ink" : "border-hairline-strong bg-surface text-muted hover:text-ink",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState title="No applications" description="Applications will appear here as people apply." />
      ) : (
        <div className="space-y-2">
          {shown.map((a) => (
            <AppRow key={a.id} gadaringId={gadaringId} app={a} onStatus={(s) => setStatus(a.id, s)} statusPill={statusPill} />
          ))}
        </div>
      )}
    </section>
  );
}

function AppRow({
  gadaringId, app, onStatus, statusPill,
}: {
  gadaringId: string; app: VolunteerApplication; onStatus: (s: VolunteerApplicationStatus) => void; statusPill: (s: VolunteerApplicationStatus) => React.ReactNode;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function review(action: "approve" | "reject") {
    setError(null);
    const optimistic: VolunteerApplicationStatus = action === "approve" ? "APPROVED" : "REJECTED";
    const previous = app.status;
    onStatus(optimistic); // optimistic UI
    startTransition(async () => {
      const res = await reviewApplicationAction(gadaringId, app.id, action);
      if (!res.ok) { onStatus(previous); setError(res.error); }
    });
  }

  return (
    <Card className="flex items-center justify-between gap-3 p-4">
      <div className="min-w-0">
        <h3 className="line-clamp-1 font-semibold text-ink">{app.applicant?.displayName ?? "Applicant"}</h3>
        <p className="text-sm text-muted">
          {app.volunteerRole?.roleName ?? "Role"}{app.skills?.length ? ` · ${app.skills.join(", ")}` : ""}
        </p>
        {error && <p className="mt-1 text-xs text-coral-ink" role="alert">{error}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {app.status === "PENDING" ? (
          <>
            <Button size="sm" onClick={() => review("approve")} disabled={pending}>Approve</Button>
            <Button size="sm" variant="secondary" onClick={() => review("reject")} disabled={pending}>Reject</Button>
          </>
        ) : (
          statusPill(app.status)
        )}
      </div>
    </Card>
  );
}
