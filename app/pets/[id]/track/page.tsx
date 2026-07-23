import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentOwner } from "@/lib/auth";
import { getDb, type Pet } from "@/lib/db";
import { ProximityRadar } from "@/components/ProximityRadar";

export const dynamic = "force-dynamic";

export default function TrackPage({ params }: { params: { id: string } }) {
  const owner = getCurrentOwner();
  if (!owner) redirect("/login");

  const pet = getDb()
    .prepare("SELECT * FROM pets WHERE id = ? AND owner_id = ?")
    .get(Number(params.id), owner.id) as Pet | undefined;

  if (!pet) notFound();

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <Link href={`/pets/${pet.id}`} className="text-sm font-semibold text-brand-600 hover:underline">
        ← Back to {pet.name}
      </Link>
      <div className="mt-3 mb-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Find {pet.name} nearby</h1>
        <p className="text-sm text-slate-600">
          A gentle radar for when your buddy is hiding under the porch.
        </p>
      </div>

      <ProximityRadar petName={pet.name} species={pet.species} />

      <p className="mt-5 rounded-2xl bg-brand-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
        <strong>How this works:</strong> a pet microchip is a passive ID tag — it’s scanned up close
        by a vet or shelter and can’t broadcast a live location on its own. This radar simulates a
        battery-powered <em>companion tag</em> paired to your pet’s profile, showing roughly how close
        they are within about a 10&nbsp;ft radius. The distance here is illustrative demo data.
      </p>
    </div>
  );
}
