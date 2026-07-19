"use client";
import { useState, useTransition } from "react";
import type { PrivacySettings } from "@/lib/api/types";
import { Card } from "@/components/ui/Card";
import { updatePrivacyAction } from "@/lib/account/actions";
import { cn } from "@/lib/utils";

export function PrivacyToggles({ privacy }: { privacy: PrivacySettings }) {
  const [marketing, setMarketing] = useState(privacy.marketingConsent ?? false);
  const [functional, setFunctional] = useState(privacy.functionalConsent ?? false);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  function update(next: { marketingConsent: boolean; functionalConsent: boolean }, revert: () => void) {
    setError(null);
    startTransition(async () => {
      const res = await updatePrivacyAction(next);
      if (!res.ok) { revert(); setError(res.error); }
    });
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-ink">Privacy & communications</h2>
        <p className="text-sm text-muted">
          Transactional messages (tickets, check-in, security) are always sent. These toggles control
          marketing and analytics only.
        </p>
      </div>
      <Card className="divide-y divide-hairline p-0">
        <ToggleRow
          label="Marketing emails & updates"
          description="Newsletters, gadaring highlights and curated picks."
          checked={marketing}
          onChange={(v) => { setMarketing(v); update({ marketingConsent: v, functionalConsent: functional }, () => setMarketing(!v)); }}
        />
        <ToggleRow
          label="Functional analytics"
          description="Helps us improve the app with usage analytics."
          checked={functional}
          onChange={(v) => { setFunctional(v); update({ marketingConsent: marketing, functionalConsent: v }, () => setFunctional(!v)); }}
        />
      </Card>
      {error && <p className="text-xs text-coral-ink" role="alert">{error}</p>}
    </section>
  );
}

function ToggleRow({ label, description, checked, onChange }: { label: string; description: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="text-sm text-muted">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40",
          checked ? "bg-brand" : "bg-hairline-strong",
        )}
      >
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-surface transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </button>
    </div>
  );
}
