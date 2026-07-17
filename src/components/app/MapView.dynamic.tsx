"use client";
import dynamic from "next/dynamic";

/**
 * SSR-safe wrapper for {@link MapView}. Leaflet needs `window`, so every
 * consumer must load the map client-side only. Import this, not MapView.
 */
export const MapViewDynamic = dynamic(() => import("./MapView").then((m) => m.MapView), {
  ssr: false,
  loading: () => <div className="h-[300px] animate-pulse rounded-lg bg-hairline" />,
});
