"use client";
import { useLocateToParams } from "@/lib/geo/use-locate-to-params";

/**
 * Pushes the visitor's location into the map URL on mount. Shares all the
 * geolocation logic with /discover via {@link useLocateToParams}. Renders nothing.
 */
export function Locate() {
  useLocateToParams("/map");
  return null;
}
