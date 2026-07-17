"use server";

// Identifies the app to Nominatim per their fair-use policy. A custom
// User-Agent can only be set server-side (browsers forbid it), which is why
// this geocode runs as a Server Action rather than a client fetch.
const NOMINATIM_UA = "gada-app/1.0 (https://gadaapp.com; contact@gadaapp.com)";

/**
 * Last-resort geocode of a free-typed address so events still get coordinates
 * when the convener never entered a lat/lng. Nigeria-scoped, best-effort — a
 * miss (or any network/parse failure) returns null and the caller lets the
 * event save without coordinates.
 */
export async function geocodeAddress(
  address: string,
): Promise<{ latitude: number; longitude: number } | null> {
  const q = address.trim();
  if (!q) return null;
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=ng`,
      { headers: { "User-Agent": NOMINATIM_UA } },
    );
    if (!res.ok) return null;
    const data = await res.json();
    if (data[0]) {
      return { latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) };
    }
  } catch {
    // Network/parse failure — treat as unresolved, don't block the event.
  }
  return null;
}
