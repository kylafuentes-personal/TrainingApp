import Link from "next/link";
import type { Pet } from "@/lib/db";
import { StatusBadge } from "./StatusBadge";
import { isStale } from "@/lib/reminders";

const EMOJI: Record<string, string> = {
  Dog: "🐶",
  Cat: "🐱",
  Rabbit: "🐰",
  Bird: "🐦",
  Other: "🐾",
};

export function PetCard({ pet }: { pet: Pet }) {
  const stale = isStale(pet.last_confirmed_at);
  return (
    <Link href={`/pets/${pet.id}`} className="card block transition hover:-translate-y-0.5 hover:shadow-soft">
      <div className="flex items-center gap-3">
        <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-3xl">
          {EMOJI[pet.species] || "🐾"}
        </div>
        <div className="min-w-0">
          <p className="truncate text-lg font-bold text-slate-900">{pet.name}</p>
          <p className="truncate text-sm text-slate-500">
            {[pet.breed, pet.color].filter(Boolean).join(" · ") || pet.species}
          </p>
        </div>
        <div className="ml-auto">
          <StatusBadge status={pet.status} />
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span>Chip #{pet.microchip_id}</span>
        {stale && (
          <span className="rounded-full bg-amber-100 px-2 py-0.5 font-semibold text-amber-700">
            Info check due
          </span>
        )}
      </div>
    </Link>
  );
}
