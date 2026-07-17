"use client";
import dynamic from "next/dynamic";

/**
 * SSR-safe wrapper for {@link PingPointMapPicker}. Leaflet needs `window`, so
 * the picker must load client-side only. Import this, not PingPointMapPicker.
 */
export const PingPointMapPickerDynamic = dynamic(
  () => import("./PingPointMapPicker").then((m) => m.PingPointMapPicker),
  {
    ssr: false,
    loading: () => <div className="h-[280px] animate-pulse rounded-lg bg-hairline" />,
  },
);
