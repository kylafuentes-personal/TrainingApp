/**
 * Location handling for exported content.
 *
 * Anything tagged here is destined for a public social post, so precise
 * coordinates would be a doxxing risk for the creator — a meme posted from a
 * bedroom should not carry that bedroom's GPS fix. Location is therefore always
 * opt-in, and always rounded down to a coarse grid before it is stored or
 * written into a file.
 */

export const GEO_GRID_DEGREES = 0.1; // ~11 km at the equator
export const GEO_PRECISION_KM = 11;

export type CoarseGeo = {
  label: string;
  lat: number;
  lon: number;
  precisionKm: number;
};

export function coarsen(lat: number, lon: number): { lat: number; lon: number } {
  const snap = (value: number) => Math.round(value / GEO_GRID_DEGREES) * GEO_GRID_DEGREES;
  return {
    lat: Number(snap(lat).toFixed(1)),
    lon: Number(snap(lon).toFixed(1)),
  };
}

export function parseGeo(input: unknown): CoarseGeo | null {
  if (!input || typeof input !== "object") return null;
  const candidate = input as Record<string, unknown>;

  const lat = Number(candidate.lat);
  const lon = Number(candidate.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;

  const label = typeof candidate.label === "string" ? candidate.label.trim().slice(0, 80) : "";
  const rounded = coarsen(lat, lon);

  return { label, lat: rounded.lat, lon: rounded.lon, precisionKm: GEO_PRECISION_KM };
}

export function formatGeo(geo: { geo_label?: string | null; geo_lat?: number | null; geo_lon?: number | null }): string | null {
  if (geo.geo_lat == null || geo.geo_lon == null) return null;
  const coords = `${geo.geo_lat.toFixed(1)}, ${geo.geo_lon.toFixed(1)}`;
  return geo.geo_label ? `${geo.geo_label} (${coords})` : coords;
}
