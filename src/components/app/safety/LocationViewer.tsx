"use client";
import { useState, useTransition } from "react";
import { MapPin, Lock, EyeOff, ExternalLink } from "lucide-react";
import type { IceLocation } from "@/lib/api/types";
import { getContactLocationAction } from "@/lib/safety/actions";
import { MapViewDynamic } from "@/components/app/MapView.dynamic";

type View =
  | { kind: "idle" }
  | { kind: "denied"; message: string }
  | { kind: "off" }            // no record / sharing disabled / null coords
  | { kind: "located"; loc: IceLocation };

/**
 * Look up one contact's live location. Consent is enforced by the API: a 403
 * (not an ICE contact) becomes an honest "not authorised" state — never an open
 * viewer. Shows the shared point on a Leaflet map, with a Google Maps link for
 * turn-by-turn directions (which a static embed can't provide).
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
        <div className="space-y-2">
          <MapViewDynamic
            markers={[
              {
                id: "shared-location",
                latitude: view.loc.latitude!,
                longitude: view.loc.longitude!,
                label: name ?? "Shared location",
              },
            ]}
            zoom={16}
            height="240px"
          />
          <a
            href={`https://www.google.com/maps?q=${view.loc.latitude},${view.loc.longitude}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-brand-ink hover:underline"
          >
            Open in Google Maps <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      )}
    </div>
  );
}
