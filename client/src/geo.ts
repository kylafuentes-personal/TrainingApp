import gazetteerRaw from "./gazetteer.json";

export interface City {
  n: string; // name
  c: string; // country
  lat: number;
  lng: number;
}

const GAZETTEER = gazetteerRaw as City[];

/** Offline forward search: match a city/place name, prioritizing prefix matches. */
export function searchCities(query: string, limit = 8): City[] {
  const needle = query.trim().toLowerCase();
  if (needle.length < 2) return [];
  const starts: City[] = [];
  const has: City[] = [];
  for (const c of GAZETTEER) {
    const name = c.n.toLowerCase();
    if (name.startsWith(needle)) starts.push(c);
    else if (name.includes(needle)) has.push(c);
    if (starts.length >= limit) break;
  }
  return starts.concat(has).slice(0, limit);
}

/** Offline reverse lookup: nearest city to a lat/lng (for click-the-globe). */
export function nearestCity(lat: number, lng: number): City | null {
  let best: City | null = null;
  let bestD = Infinity;
  const cosLat = Math.cos((lat * Math.PI) / 180);
  for (const c of GAZETTEER) {
    const dLat = c.lat - lat;
    const dLng = (c.lng - lng) * cosLat;
    const d = dLat * dLat + dLng * dLng;
    if (d < bestD) {
      bestD = d;
      best = c;
    }
  }
  return best;
}
