import { useState } from "react";
import { CATEGORY_META } from "../types";
import type { Category, Place } from "../types";
import { createPlace } from "../api";

interface Props {
  onClose: () => void;
  onCreated: (place: Place) => void;
}

const CATEGORY_OPTIONS = Object.keys(CATEGORY_META) as Category[];

export default function AddPlaceForm({ onClose, onCreated }: Props) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("hidden-gem");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [description, setDescription] = useState("");
  const [vibeTags, setVibeTags] = useState("");
  const [submittedBy, setSubmittedBy] = useState("");
  const [priceHint, setPriceHint] = useState("");
  const [photos, setPhotos] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const latNum = Number(lat);
  const lngNum = Number(lng);
  const coordsValid = lat !== "" && lng !== "" && !Number.isNaN(latNum) && !Number.isNaN(lngNum) && latNum >= -90 && latNum <= 90 && lngNum >= -180 && lngNum <= 180;

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []).slice(0, 6);
    setPhotos(files);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !country.trim() || !description.trim() || !coordsValid) {
      setError("Please fill in name, country, description, and a valid latitude/longitude.");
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
    <div className="modal-overlay" onClick={onClose}>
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

          <div className="form-row">
            <label>
              Latitude*
              <input
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="e.g. 41.0082"
                inputMode="decimal"
                required
              />
            </label>
            <label>
              Longitude*
              <input
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="e.g. 28.9784"
                inputMode="decimal"
                required
              />
            </label>
          </div>
          <p className="hint">Tip: search "[place name] coordinates" or long-press it in Google Maps to copy lat/lng.</p>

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
