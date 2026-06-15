"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, ShieldCheck, Square } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { FormError } from "@/components/ui/Input";
import { updateLiveLocationAction, stopSharingAction } from "@/lib/safety/actions";

// Push a fresh fix at most this often, even if the device reports more frequently.
const MIN_INTERVAL_MS = 15_000;

export function LiveLocationShare() {
  const [sharing, setSharing] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastAt, setLastAt] = useState<string | null>(null);

  const watchId = useRef<number | null>(null);
  const lastSent = useRef(0);
  const sharingRef = useRef(false);
  sharingRef.current = sharing;

  const clearWatch = useCallback(() => {
    if (watchId.current !== null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
  }, []);

  const stop = useCallback(async () => {
    clearWatch();
    setSharing(false);
    await stopSharingAction();
  }, [clearWatch]);

  // Best-effort: stop broadcasting if the user leaves the page while sharing,
  // so a stale last-known location isn't left visible to contacts.
  useEffect(() => {
    return () => {
      if (sharingRef.current) {
        clearWatch();
        void stopSharingAction();
      }
    };
  }, [clearWatch]);

  function start() {
    setError(null);
    if (!("geolocation" in navigator)) {
      setError("Location isn't available in this browser.");
      return;
    }
    setStarting(true);
    // getCurrentPosition first so the permission prompt is tied to this click.
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const res = await updateLiveLocationAction(pos.coords.latitude, pos.coords.longitude);
        setStarting(false);
        if (!res.ok) { setError(res.error); return; }
        lastSent.current = Date.now();
        setLastAt(new Date().toLocaleTimeString());
        setSharing(true);
        // Then keep it fresh as the device moves (throttled).
        watchId.current = navigator.geolocation.watchPosition(
          async (p) => {
            const now = Date.now();
            if (now - lastSent.current < MIN_INTERVAL_MS) return;
            lastSent.current = now;
            const r = await updateLiveLocationAction(p.coords.latitude, p.coords.longitude);
            if (r.ok) setLastAt(new Date().toLocaleTimeString());
          },
          (geErr) => setError(geErr.message || "Lost access to your location."),
          { enableHighAccuracy: true, maximumAge: 10_000, timeout: 20_000 },
        );
      },
      (geErr) => {
        setStarting(false);
        setError(
          geErr.code === geErr.PERMISSION_DENIED
            ? "Location permission was denied. Enable it in your browser to share."
            : geErr.message || "Couldn't get your location.",
        );
      },
      { enableHighAccuracy: true, timeout: 20_000 },
    );
  }

  return (
    <section className="space-y-3">
      <div>
        <h2 className="text-lg font-semibold text-ink">Share live location</h2>
        <p className="text-sm text-muted">
          Broadcast your location to your emergency contacts. Only people you&apos;ve mutually added as ICE
          contacts can see it, and only while sharing is on.
        </p>
      </div>

      <FormError>{error}</FormError>

      {sharing ? (
        // Always-visible "you are sharing" indicator with one-tap stop.
        <Card className="flex items-center gap-3 border-brand/40 bg-brand-tint/40 p-4">
          <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-white">
            <MapPin className="h-4 w-4" aria-hidden />
            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 animate-pulse rounded-full bg-coral ring-2 ring-surface" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-ink">You are sharing your live location</p>
            <p className="text-xs text-muted">{lastAt ? `Last updated ${lastAt}` : "Updating…"}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={() => void stop()}>
            <Square className="h-4 w-4" /> Stop
          </Button>
        </Card>
      ) : (
        <Card className="flex items-center gap-3 p-4">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-hairline text-muted">
            <ShieldCheck className="h-4 w-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-ink">Not sharing</p>
            <p className="text-xs text-muted">Your location is private until you start.</p>
          </div>
          <Button size="sm" onClick={start} disabled={starting}>
            {starting ? "Starting…" : "Start sharing"}
          </Button>
        </Card>
      )}
      <p className="text-xs text-faint">
        Sharing runs only while this page is open. Closing the tab stops broadcasting.
      </p>
    </section>
  );
}
