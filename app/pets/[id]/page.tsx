import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentOwner } from "@/lib/auth";
import { getDb, type Pet } from "@/lib/db";
import { daysSince, isStale, REMINDER_DAYS } from "@/lib/reminders";
import { PetManager } from "@/components/PetManager";

export const dynamic = "force-dynamic";

export default function PetDetailPage({ params }: { params: { id: string } }) {
  const owner = getCurrentOwner();
  if (!owner) redirect("/login");

  const pet = getDb()
    .prepare("SELECT * FROM pets WHERE id = ? AND owner_id = ?")
    .get(Number(params.id), owner.id) as Pet | undefined;

  if (!pet) notFound();

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <Link href="/dashboard" className="text-sm font-semibold text-brand-600 hover:underline">
        ← Back to my pets
      </Link>
      <PetManager
        pet={pet}
        stale={isStale(pet.last_confirmed_at)}
        daysSinceConfirmed={daysSince(pet.last_confirmed_at)}
        reminderDays={REMINDER_DAYS}
      />
    </div>
  );
}
