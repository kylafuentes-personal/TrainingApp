import { useEffect, useMemo, useState } from "react";
import "./App.css";
import GlobeView from "./components/GlobeView";
import SearchBar from "./components/SearchBar";
import CategoryFilter from "./components/CategoryFilter";
import PlaceDetail from "./components/PlaceDetail";
import AddPlaceForm from "./components/AddPlaceForm";
import { fetchPlaces } from "./api";
import { nearestCity } from "./geo";
import type { Category, Place } from "./types";

export interface PickedLocation {
  lat: number;
  lng: number;
  city: string;
  country: string;
}

export default function App() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [picking, setPicking] = useState(false);
  const [pickedLocation, setPickedLocation] = useState<PickedLocation | null>(null);

  useEffect(() => {
    fetchPlaces()
      .then((data) => setPlaces(data))
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Failed to load places"))
      .finally(() => setLoading(false));
  }, []);

  const filteredPlaces = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return places.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (!needle) return true;
      return (
        p.name.toLowerCase().includes(needle) ||
        p.country.toLowerCase().includes(needle) ||
        (p.city ?? "").toLowerCase().includes(needle) ||
        p.description.toLowerCase().includes(needle) ||
        p.vibeTags.some((t) => t.toLowerCase().includes(needle))
      );
    });
  }, [places, search, category]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: places.length };
    for (const p of places) c[p.category] = (c[p.category] ?? 0) + 1;
    return c;
  }, [places]);

  const selectedPlace = places.find((p) => p.id === selectedId) ?? null;

  function handleSelect(place: Place) {
    setSelectedId(place.id);
  }

  function handleTipAdded(placeId: number, tip: Place["tips"][number]) {
    setPlaces((prev) => prev.map((p) => (p.id === placeId ? { ...p, tips: [tip, ...p.tips] } : p)));
  }

  function handleCreated(place: Place) {
    setPlaces((prev) => [place, ...prev]);
    setShowAddForm(false);
    setSelectedId(place.id);
  }

  function handleGlobePick(lat: number, lng: number) {
    const near = nearestCity(lat, lng);
    setPickedLocation({ lat, lng, city: near?.n ?? "", country: near?.c ?? "" });
    setPicking(false);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-glyph">🧭</span>
          <div>
            <h1>Off the Map</h1>
            <p>Real places, off-beat stays, found by travelers like you</p>
          </div>
        </div>
        <div className="topbar-controls">
          <SearchBar value={search} onChange={setSearch} />
          <button className="primary-btn" onClick={() => setShowAddForm(true)}>
            + Add a place
          </button>
        </div>
      </header>

      <CategoryFilter value={category} onChange={setCategory} counts={counts} />

      <main className="main">
        <GlobeView
          places={filteredPlaces}
          selectedId={selectedId}
          onSelect={handleSelect}
          picking={picking}
          onGlobePick={handleGlobePick}
        />

        {picking && (
          <div className="pick-banner">
            📍 Click anywhere on the globe to drop the pin
            <button onClick={() => setPicking(false)}>Cancel</button>
          </div>
        )}

        {loading && <div className="overlay-note">Loading the map…</div>}
        {loadError && (
          <div className="overlay-note overlay-error">
            Couldn't reach the API ({loadError}). Is the server running on port 4000?
          </div>
        )}
        {!loading && !loadError && filteredPlaces.length === 0 && (
          <div className="overlay-note">No places match yet. Try a different search or be the first to add one.</div>
        )}

        <div className="place-list">
          <h2>{filteredPlaces.length} place{filteredPlaces.length === 1 ? "" : "s"}</h2>
          <ul>
            {filteredPlaces.map((p) => (
              <li
                key={p.id}
                className={p.id === selectedId ? "place-list-item active" : "place-list-item"}
                onClick={() => handleSelect(p)}
              >
                <span className="place-list-name">{p.name}</span>
                <span className="place-list-loc">
                  {p.city ? `${p.city}, ` : ""}
                  {p.country}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {selectedPlace && (
          <PlaceDetail place={selectedPlace} onClose={() => setSelectedId(null)} onTipAdded={handleTipAdded} />
        )}
      </main>

      {showAddForm && (
        <AddPlaceForm
          hidden={picking}
          onClose={() => setShowAddForm(false)}
          onCreated={handleCreated}
          onRequestPick={() => setPicking(true)}
          pickedLocation={pickedLocation}
          onConsumePicked={() => setPickedLocation(null)}
        />
      )}
    </div>
  );
}
