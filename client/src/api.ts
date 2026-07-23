import type { Place, Tip } from "./types";

async function handle<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return res.json();
}

export function fetchPlaces(params: { category?: string; q?: string } = {}): Promise<Place[]> {
  const search = new URLSearchParams();
  if (params.category && params.category !== "all") search.set("category", params.category);
  if (params.q) search.set("q", params.q);
  const qs = search.toString();
  return fetch(`/api/places${qs ? `?${qs}` : ""}`).then((r) => handle<Place[]>(r));
}

export function fetchPlace(id: number): Promise<Place> {
  return fetch(`/api/places/${id}`).then((r) => handle<Place>(r));
}

export function createPlace(formData: FormData): Promise<Place> {
  return fetch("/api/places", { method: "POST", body: formData }).then((r) => handle<Place>(r));
}

export function addTip(placeId: number, author: string, body: string): Promise<Tip> {
  return fetch(`/api/places/${placeId}/tips`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ author, body }),
  }).then((r) => handle<Tip>(r));
}
