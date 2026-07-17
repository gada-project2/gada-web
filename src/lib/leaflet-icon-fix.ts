import L from "leaflet";
import marker2x from "leaflet/dist/images/marker-icon-2x.png";
import marker from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

/**
 * Leaflet's default marker icons resolve to broken URLs under bundlers because
 * it derives image paths from its own script location. Point them at the
 * bundled assets instead. Safe to call more than once. Call inside a client
 * component's effect (never during SSR — Leaflet touches `window`).
 */
export function fixLeafletIcons() {
  delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: (marker2x as { src?: string }).src ?? (marker2x as unknown as string),
    iconUrl: (marker as { src?: string }).src ?? (marker as unknown as string),
    shadowUrl: (markerShadow as { src?: string }).src ?? (markerShadow as unknown as string),
  });
}
