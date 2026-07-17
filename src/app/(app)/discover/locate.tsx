"use client";
import { useLocateToParams } from "@/lib/geo/use-locate-to-params";

/**
 * Pushes the visitor's location into the discover URL on mount. All the
 * geolocation logic lives in {@link useLocateToParams}, shared with /map.
 * Renders nothing.
 */
export function Locate() {
  useLocateToParams("/discover");
  return null;
}
