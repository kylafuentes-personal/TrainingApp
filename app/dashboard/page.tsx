import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentOwner } from "@/lib/auth";
import { getDb, type Pet } from "@/lib/db";
import { isStale } from "@/lib/reminders";
import { PetCard } from "@/components/PetCard";
import { ReminderBanner } from "@/components/ReminderBanner";

export const dynamic = "force-dynamic";

export default function DashboardPage() {
  const owner = getCurrentOwner();
  if (!owner) redirect("/login");

  const pets = getDb()
    .prepare("SELECT * FROM pets WHERE owner_id = ? ORDER BY created_at DESC")
    .all(owner.id) as Pet[];

  const stalePets = pets.filter((p) => isStale(p.last_confirmed_at));

  return (
    <div className="mx-auto max-w-6xl px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">Hi {owner.name.split(" ")[0]} 👋</h1>
          <p className="text-slate-600">Here are your registered companions.</p>
        </div>
        <Link href="/pets/new" className="btn-primary">
          + Register a pet
        </Link>
      </div>

      <div className="mt-6 space-y-6">
        <ReminderBanner pets={stalePets} />

        {pets.length === 0 ? (
          <div className="card text-center">
            <div className="text-5xl">🐾</div>
            <h2 className="mt-3 text-xl font-bold text-slate-900">No pets registered yet</h2>
            <p className="mt-1 text-slate-600">
              Let’s add your first furry friend and their microchip.
            </p>
            <Link href="/pets/new" className="btn-primary mt-5">
              Register my pet
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {pets.map((pet) => (
              <PetCard key={pet.id} pet={pet} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
