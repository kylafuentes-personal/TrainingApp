import { useEffect, useState } from "react";
import { CATEGORY_META } from "../types";
import type { Category, Place } from "../types";
import { createPlace } from "../api";
import { searchCities } from "../geo";
import type { City } from "../geo";

interface Props {
  hidden?: boolean;
  onClose: () => void;
  onCreated: (place: Place) => void;
  onRequestPick: () => void;
  pickedLocation: { lat: number; lng: number; city: string; country: string } | null;
  onConsumePicked: () => void;
}

const CATEGORY_OPTIONS = Object.keys(CATEGORY_META) as Category[];

export default function AddPlaceForm({
  hidden = false,
  onClose,
  onCreated,
  onRequestPick,
  pickedLocation,
  onConsumePicked,
}: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("off-beat-stay");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [addr, setAddr] = useState("");
  const [suggestions, setSuggestions] = useState<City[]>([]);
  const [showSuggest, setShowSuggest] = useState(false);
  const [description, setDescription] = useState("");
  const [vibeTags, setVibeTags] = useState("");
  const [submittedBy, setSubmittedBy] = useState("");
  const [priceHint, setPriceHint] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const latNum = Number(lat);
  const lngNum = Number(lng);
  const coordsValid =
    lat !== "" && lng !== "" && !Number.isNaN(latNum) && !Number.isNaN(lngNum) && latNum >= -90 && latNum <= 90 && lngNum >= -180 && lngNum <= 180;

  // When a spot is picked on the globe, fill in the location fields.
  useEffect(() => {
    if (!pickedLocation) return;
    setLat(pickedLocation.lat.toFixed(4));
    setLng(pickedLocation.lng.toFixed(4));
    if (pickedLocation.city) setCity(pickedLocation.city);
    if (pickedLocation.country) setCountry(pickedLocation.country);
    setAddr(pickedLocation.city ? `near ${pickedLocation.city}, ${pickedLocation.country}` : `${pickedLocation.lat.toFixed(3)}, ${pickedLocation.lng.toFixed(3)}`);
    setShowSuggest(false);
    onConsumePicked();
  }, [pickedLocation, onConsumePicked]);

  function handleAddrChange(value: string) {
    setAddr(value);
    setSuggestions(searchCities(value));
    setShowSuggest(true);
  }

  function selectCity(c: City) {
    setAddr(`${c.n}, ${c.c}`);
    setCity(c.n);
    setCountry(c.c);
    setLat(c.lat.toFixed(4));
    setLng(c.lng.toFixed(4));
    setShowSuggest(false);
  }

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 6);
    setPhotos(files);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !country.trim() || !description.trim() || !coordsValid) {
      setError("Please fill in a name, description, and a location (search a city or click the globe).");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.set("name", name.trim());
      fd.set("category", category);
      fd.set("country", country.trim());
      fd.set("city", city.trim());
      fd.set("lat", String(latNum));
      fd.set("lng", String(lngNum));
      fd.set("description", description.trim());
      fd.set("vibeTags", vibeTags);
      fd.set("submittedBy", submittedBy.trim());
      fd.set("priceHint", priceHint.trim());
      photos.forEach((file) => fd.append("photos", file));

      const place = await createPlace(fd);
      onCreated(place);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong submitting your place.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-overlay" style={hidden ? { display: "none" } : undefined} onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="detail-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
        <h2>Add a niche place</h2>
        <p className="modal-subtitle">Know a spot that deserves more love? Share it with real photos.</p>

        <form className="add-place-form" onSubmit={handleSubmit}>
          <label>
            Place name*
            <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} required />
          </label>

          <label>
            Category*
            <select value={category} onChange={(e) => setCategory(e.target.value as Category)}>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_META[c].emoji} {CATEGORY_META[c].label}
                </option>
              ))}
            </select>
          </label>

          <label>
            Where is it?*
            <div className="loc-field">
              <div className="loc-row">
                <input
                  value={addr}
                  onChange={(e) => handleAddrChange(e.target.value)}
                  onFocus={() => addr && setShowSuggest(true)}
                  placeholder="Type a city… e.g. Fukuoka"
                  autoComplete="off"
                />
                <button type="button" className="pick-btn" onClick={onRequestPick}>
                  📍 Click the globe
                </button>
              </div>
              {showSuggest && suggestions.length > 0 && (
                <div className="loc-suggest">
                  {suggestions.map((c, i) => (
                    <div key={`${c.n}-${c.c}-${i}`} onClick={() => selectCity(c)}>
                      <strong>{c.n}</strong> <span className="muted">{c.c}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </label>
          <p className="hint">Search a major city, or click the globe to drop the pin anywhere — coordinates fill in for you.</p>

          <div className="form-row">
            <label>
              Country*
              <input value={country} onChange={(e) => setCountry(e.target.value)} maxLength={80} required />
            </label>
            <label>
              City / region
              <input value={city} onChange={(e) => setCity(e.target.value)} maxLength={80} />
            </label>
          </div>

          <details className="coords-details">
            <summary>Coordinates (auto-filled — click to fine-tune)</summary>
            <div className="form-row">
              <label>
                Latitude*
                <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="e.g. 41.0082" inputMode="decimal" required />
              </label>
              <label>
                Longitude*
                <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="e.g. 28.9784" inputMode="decimal" required />
              </label>
            </div>
          </details>

          <label>
            Description*
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="What makes it special? How do you find it? Why is it off the beaten path?"
              required
            />
          </label>

          <label>
            Vibe tags (comma separated)
            <input value={vibeTags} onChange={(e) => setVibeTags(e.target.value)} placeholder="e.g. remote, family-run, sunset views" />
          </label>

          <div className="form-row">
            <label>
              Price hint
              <input value={priceHint} onChange={(e) => setPriceHint(e.target.value)} placeholder="e.g. $20/night" />
            </label>
            <label>
              Your name
              <input value={submittedBy} onChange={(e) => setSubmittedBy(e.target.value)} placeholder="Anonymous traveler" maxLength={60} />
            </label>
          </div>

          <label>
            Real photos (up to 6)
            <input type="file" accept="image/*" multiple onChange={handleFiles} />
          </label>
          {photos.length > 0 && (
            <div className="thumb-row">
              {photos.map((f, i) => (
                <img key={i} src={URL.createObjectURL(f)} alt="" className="thumb" />
              ))}
            </div>
          )}

          {error && <p className="form-error">{error}</p>}

          <button type="submit" className="primary-btn" disabled={submitting}>
            {submitting ? "Submitting…" : "Add place to the globe"}
          </button>
        </form>
      </div>
    </div>
  );
}
