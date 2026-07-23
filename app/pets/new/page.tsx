"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PhotoPicker } from "@/components/PhotoPicker";

const SPECIES = ["Dog", "Cat", "Rabbit", "Bird", "Other"];

export default function NewPetPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/pets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...Object.fromEntries(form.entries()), photo_url: photo }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      setError(data.error || "Something went wrong. Please try again.");
      return;
    }
    const data = await res.json();
    router.push(`/pets/${data.id}`);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-10">
      <Link href="/dashboard" className="text-sm font-semibold text-brand-600 hover:underline">
        ← Back to my pets
      </Link>
      <div className="card mt-3">
        <h1 className="text-2xl font-extrabold text-slate-900">Register a pet</h1>
        <p className="mt-1 text-sm text-slate-600">
          Add your companion and their microchip number. You’ll find the chip number on your vet or
          shelter paperwork.
        </p>

        {error && (
          <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <PhotoPicker value={photo} onChange={setPhoto} emoji="🐶" />
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="field-label" htmlFor="name">Pet’s name</label>
              <input id="name" name="name" className="field-input" placeholder="Biscuit" required />
            </div>
            <div>
              <label className="field-label" htmlFor="species">Species</label>
              <select id="species" name="species" className="field-input" defaultValue="Dog">
                {SPECIES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="breed">Breed (optional)</label>
              <input id="breed" name="breed" className="field-input" placeholder="Golden Retriever" />
            </div>
            <div>
              <label className="field-label" htmlFor="color">Color / markings (optional)</label>
              <input id="color" name="color" className="field-input" placeholder="Golden" />
            </div>
            <div>
              <label className="field-label" htmlFor="birthdate">Birthday (optional)</label>
              <input id="birthdate" name="birthdate" type="date" className="field-input" />
            </div>
            <div>
              <label className="field-label" htmlFor="microchip_id">Microchip ID</label>
              <input id="microchip_id" name="microchip_id" className="field-input" placeholder="985-1120-0043-7781" required />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="notes">Notes (optional)</label>
            <textarea id="notes" name="notes" className="field-input" rows={3} placeholder="Anything helpful — temperament, medical needs, favorite treats…" />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "Registering…" : "Register pet"}
          </button>
        </form>
      </div>
    </div>
  );
}
