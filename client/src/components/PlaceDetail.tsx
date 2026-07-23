import { useState } from "react";
import type { Place } from "../types";
import { CATEGORY_META } from "../types";
import { addTip } from "../api";

interface Props {
  place: Place;
  onClose: () => void;
  onTipAdded: (placeId: number, tip: Place["tips"][number]) => void;
}

export default function PlaceDetail({ place, onClose, onTipAdded }: Props) {
  const [activePhoto, setActivePhoto] = useState(0);
  const [tipAuthor, setTipAuthor] = useState("");
  const [tipBody, setTipBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const meta = CATEGORY_META[place.category];
  const photos = place.photos;

  async function handleTipSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!tipBody.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const tip = await addTip(place.id, tipAuthor, tipBody);
      onTipAdded(place.id, tip);
      setTipBody("");
      setTipAuthor("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="detail-panel">
      <button className="detail-close" onClick={onClose} aria-label="Close">
        ✕
      </button>

      <div className="detail-gallery">
        {photos.length > 0 ? (
          <>
            <img src={photos[activePhoto].url} alt={place.name} className="detail-hero" />
            {photos.length > 1 && (
              <div className="thumb-row">
                {photos.map((p, i) => (
                  <img
                    key={p.id}
                    src={p.url}
                    alt=""
                    className={`thumb${i === activePhoto ? " thumb-active" : ""}`}
                    onClick={() => setActivePhoto(i)}
                  />
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="detail-hero detail-hero-empty">No photos yet — be the first to add one</div>
        )}
      </div>

      <div className="detail-body">
        <span className="badge" style={{ background: meta.color + "22", color: meta.color, borderColor: meta.color }}>
          {meta.emoji} {meta.label}
        </span>
        <h2>{place.name}</h2>
        <p className="detail-location">
          {place.city ? `${place.city}, ` : ""}
          {place.country}
        </p>
        {place.priceHint && <p className="price-hint">💰 {place.priceHint}</p>}
        <p className="detail-description">{place.description}</p>

        {place.vibeTags.length > 0 && (
          <div className="tag-row">
            {place.vibeTags.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        )}

        <p className="submitted-by">Submitted by {place.submittedBy}</p>

        <div className="tips-section">
          <h3>Traveler tips ({place.tips.length})</h3>
          {place.tips.length === 0 && <p className="empty-note">No tips yet. Share what you know.</p>}
          <ul className="tips-list">
            {place.tips.map((tip) => (
              <li key={tip.id}>
                <strong>{tip.author}</strong>
                <p>{tip.body}</p>
              </li>
            ))}
          </ul>

          <form className="tip-form" onSubmit={handleTipSubmit}>
            <input
              type="text"
              placeholder="Your name (optional)"
              value={tipAuthor}
              onChange={(e) => setTipAuthor(e.target.value)}
              maxLength={60}
            />
            <textarea
              placeholder="Got a tip for future travelers? e.g. best time to visit, how to get in touch..."
              value={tipBody}
              onChange={(e) => setTipBody(e.target.value)}
              maxLength={500}
              rows={3}
            />
            {error && <p className="form-error">{error}</p>}
            <button type="submit" disabled={submitting || !tipBody.trim()}>
              {submitting ? "Posting…" : "Post tip"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
