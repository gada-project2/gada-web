"use client";
import { useState, useTransition } from "react";
import { MapPin, Lock, EyeOff, ExternalLink } from "lucide-react";
import type { IceLocation } from "@/lib/api/types";
import { getContactLocationAction } from "@/lib/safety/actions";

type View =
  | { kind: "idle" }
  | { kind: "denied"; message: string }
  | { kind: "off" }            // no record / sharing disabled / null coords
  | { kind: "located"; loc: IceLocation };

/**
 * Look up one contact's live location. Consent is enforced by the API: a 403
 * (not an ICE contact) becomes an honest "not authorised" state — never an open
 * viewer. No heavy map SDK yet; we show coordinates + a maps link. TODO(map-sdk).
 */
export function LocationViewer({ userId, name }: { userId: string; name?: string | null }) {
  const [view, setView] = useState<View>({ kind: "idle" });
  const [pending, startTransition] = useTransition();

  function locate() {
    startTransition(async () => {
      const res = await getContactLocationAction(userId);
      if (!res.ok) { setView({ kind: "denied", message: res.error }); return; }
      const loc = res.location;
      if (!loc || !loc.sharingEnabled || loc.latitude == null || loc.longitude == null) {
        setView({ kind: "off" });
        return;
      }
      setView({ kind: "located", loc });
    });
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={locate}
        disabled={pending}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-ink outline-none hover:underline focus-visible:underline disabled:opacity-50"
      >
        <MapPin className="h-4 w-4" /> {pending ? "Locating…" : "View location"}
      </button>

      {view.kind === "denied" && (
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden /> {view.message}
        </p>
      )}
      {view.kind === "off" && (
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <EyeOff className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {name ?? "This contact"} isn&apos;t sharing their location right now.
        </p>
      )}
      {view.kind === "located" && (
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-ink">
          <span className="font-medium tabular-nums">
            {view.loc.latitude!.toFixed(5)}, {view.loc.longitude!.toFixed(5)}
          </span>
          <a
            href={`https://www.google.com/maps?q=${view.loc.latitude},${view.loc.longitude}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-brand-ink hover:underline"
          >
            Open in maps <ExternalLink className="h-3 w-3" />
          </a>
        </p>
      )}
    </div>
  );
}
