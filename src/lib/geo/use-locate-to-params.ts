"use client";
import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";

// Fallback location when geolocation is denied or unavailable — Abuja.
const ABUJA = { lat: 9.0765, lng: 7.3986 };
const RADIUS_KM = 50;

/**
 * Resolves the visitor's location on mount and pushes it into the URL as
 * lat/lng/radius so a (server) page can fetch nearby events. The production
 * /events endpoint honours `lat`+`lng` (with `radius` in km) and returns a
 * `distance` on each event.
 *
 * Runs once per visit: if the URL already carries coords we leave it alone, so
 * there's no redirect loop and a manual filter isn't overridden. On denial or
 * error we fall back to Abuja so the page stays location-scoped either way.
 *
 * Shared by /discover and /map — pass the page's own base path so the replace
 * keeps the user on the right route.
 */
export function useLocateToParams(basePath: string, radiusKm: number = RADIUS_KM) {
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
      next.set("radius", String(radiusKm));
      router.replace(`${basePath}?${next.toString()}`);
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
  }, [params, router, basePath, radiusKm]);
}
