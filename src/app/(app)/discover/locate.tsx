"use client";
import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// Fallback location when geolocation is denied or unavailable — Abuja.
const ABUJA = { lat: 9.0765, lng: 7.3986 };
const RADIUS_KM = 50;

/**
 * Resolves the visitor's location on mount and pushes it into the URL as
 * lat/lng/radius so the (server) discover page can fetch nearby events. The
 * production /events endpoint honours `lat`+`lng` (with `radius` in km) and
 * returns a `distance` on each event.
 *
 * Runs once per visit: if the URL already carries coords we leave it alone, so
 * there's no redirect loop and a manual filter isn't overridden. On denial or
 * error we fall back to Abuja so the list stays location-scoped either way.
 * Renders nothing.
 */
export function Locate() {
  const router = useRouter();
  const params = useSearchParams();
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    if (params.get("lat") && params.get("lng")) return; // already located
    ran.current = true;

    const apply = (lat: number, lng: number) => {
      const next = new URLSearchParams(params.toString());
      next.set("lat", lat.toFixed(6));
      next.set("lng", lng.toFixed(6));
      next.set("radius", String(RADIUS_KM));
      router.replace(`/discover?${next.toString()}`);
    };

    if (typeof navigator === "undefined" || !navigator.geolocation) {
      apply(ABUJA.lat, ABUJA.lng);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => apply(pos.coords.latitude, pos.coords.longitude),
      () => apply(ABUJA.lat, ABUJA.lng), // denied / unavailable → Abuja default
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 300_000 },
    );
  }, [params, router]);

  return null;
}
