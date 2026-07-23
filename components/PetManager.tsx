"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Pet } from "@/lib/db";
import { StatusBadge } from "./StatusBadge";
import { PetAvatar } from "./PetAvatar";
import { PhotoPicker } from "./PhotoPicker";

const SPECIES = ["Dog", "Cat", "Rabbit", "Bird", "Other"];
const EMOJI: Record<string, string> = { Dog: "🐶", Cat: "🐱", Rabbit: "🐰", Bird: "🐦", Other: "🐾" };

export function PetManager({
  pet,
  stale,
  daysSinceConfirmed,
  reminderDays,
}: {
  pet: Pet;
  stale: boolean;
  daysSinceConfirmed: number;
  reminderDays: number;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<string | null>(pet.photo_url);
  const isLost = pet.status === "lost";

  async function call(url: string, options: RequestInit) {
    setBusy(true);
    setError(null);
    const res = await fetch(url, options);
    setBusy(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong. Please try again.");
      return false;
    }
    router.refresh();
    return true;
  }

  async function onSaveEdit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const ok = await call(`/api/pets/${pet.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(form.entries()), photo_url: photo }),
    });
    if (ok) setEditing(false);
  }

  function toggleLost() {
    call(`/api/pets/${pet.id}/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: isLost ? "safe" : "lost" }),
    });
  }

  function confirmInfo() {
    call(`/api/pets/${pet.id}/confirm`, { method: "POST" });
  }

  async function remove() {
    if (!confirm(`Remove ${pet.name} from your account? This can’t be undone.`)) return;
    const ok = await call(`/api/pets/${pet.id}`, { method: "DELETE" });
    if (ok) router.push("/dashboard");
  }

  return (
    <div className="mt-3 space-y-6">
      {error && <p className="rounded-2xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>}

      {/* Lost banner */}
      {isLost && (
        <div className="rounded-3xl bg-rose-50 p-5 ring-1 ring-rose-200">
          <h3 className="font-bold text-rose-900">🚨 {pet.name} is marked lost</h3>
          <p className="mt-0.5 text-sm text-rose-800">
            Anyone who finds {pet.name} and looks up the chip on our “Found a pet?” page can now see
            your contact details. Mark them found the moment they’re safe.
          </p>
        </div>
      )}

      {/* 6-month reminder */}
      {stale && !editing && (
        <div className="rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200">
          <h3 className="font-bold text-amber-900">🗓️ Please confirm your details</h3>
          <p className="mt-0.5 text-sm text-amber-800">
            It’s been {daysSinceConfirmed} days since this info was confirmed (we check in every{" "}
            {reminderDays}). A quick confirm keeps {pet.name} protected.
          </p>
          <button onClick={confirmInfo} className="btn-primary mt-3" disabled={busy}>
            My info is current
          </button>
        </div>
      )}

      <div className="card">
        <div className="flex items-center gap-4">
          <PetAvatar photoUrl={pet.photo_url} emoji={EMOJI[pet.species] || "🐾"} size="h-16 w-16" text="text-4xl" />
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900">{pet.name}</h1>
            <p className="text-sm text-slate-500">
              {[pet.breed, pet.color].filter(Boolean).join(" · ") || pet.species}
            </p>
          </div>
          <div className="ml-auto">
            <StatusBadge status={pet.status} />
          </div>
        </div>

        {!editing ? (
          <>
            <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <Detail label="Species" value={pet.species} />
              <Detail label="Microchip ID" value={pet.microchip_id} />
              <Detail label="Breed" value={pet.breed} />
              <Detail label="Color / markings" value={pet.color} />
              <Detail label="Birthday" value={pet.birthdate} />
              <Detail label="Last confirmed" value={`${daysSinceConfirmed} days ago`} />
            </dl>
            {pet.notes && (
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Notes</p>
                <p className="mt-1 text-sm text-slate-700">{pet.notes}</p>
              </div>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              <button onClick={() => setEditing(true)} className="btn-secondary">
                ✏️ Edit details
              </button>
              <Link href={`/pets/${pet.id}/track`} className="btn-secondary">
                📡 See nearby
              </Link>
              {!stale && (
                <button onClick={confirmInfo} className="btn-ghost" disabled={busy}>
                  Confirm info is current
                </button>
              )}
              <button
                onClick={toggleLost}
                className={isLost ? "btn-primary" : "btn-danger"}
                disabled={busy}
              >
                {isLost ? "✅ Mark found" : "🚨 Mark lost"}
              </button>
            </div>

            <button onClick={remove} className="mt-4 text-xs text-slate-400 hover:text-rose-500" disabled={busy}>
              Remove this pet
            </button>
          </>
        ) : (
          <form onSubmit={onSaveEdit} className="mt-6 space-y-4">
            <PhotoPicker value={photo} onChange={setPhoto} emoji={EMOJI[pet.species] || "🐾"} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Pet’s name" name="name" defaultValue={pet.name} required />
              <div>
                <label className="field-label" htmlFor="species">Species</label>
                <select id="species" name="species" className="field-input" defaultValue={pet.species}>
                  {SPECIES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <Field label="Breed" name="breed" defaultValue={pet.breed ?? ""} />
              <Field label="Color / markings" name="color" defaultValue={pet.color ?? ""} />
              <Field label="Birthday" name="birthdate" type="date" defaultValue={pet.birthdate ?? ""} />
              <Field label="Microchip ID" name="microchip_id" defaultValue={pet.microchip_id} required />
            </div>
            <div>
              <label className="field-label" htmlFor="notes">Notes</label>
              <textarea id="notes" name="notes" className="field-input" rows={3} defaultValue={pet.notes ?? ""} />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary" disabled={busy}>
                {busy ? "Saving…" : "Save changes"}
              </button>
              <button type="button" onClick={() => setEditing(false)} className="btn-ghost">
                Cancel
              </button>
            </div>
            <p className="text-xs text-slate-400">Saving also confirms your info is current.</p>
          </form>
        )}
      </div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
      <dd className="mt-0.5 text-slate-800">{value || "—"}</dd>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="field-label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} className="field-input" defaultValue={defaultValue} required={required} />
    </div>
  );
}
