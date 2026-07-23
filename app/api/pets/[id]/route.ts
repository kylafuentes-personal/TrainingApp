import { NextResponse } from "next/server";
import { getDb, type Pet } from "@/lib/db";
import { getSessionOwnerId } from "@/lib/auth";

/** Load a pet only if it belongs to the current owner. */
function loadOwnedPet(petId: number, ownerId: number): Pet | null {
  const pet = getDb()
    .prepare("SELECT * FROM pets WHERE id = ? AND owner_id = ?")
    .get(petId, ownerId) as Pet | undefined;
  return pet ?? null;
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ownerId = getSessionOwnerId();
  if (!ownerId) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const petId = Number(params.id);
  const pet = loadOwnedPet(petId, ownerId);
  if (!pet) return NextResponse.json({ error: "Pet not found." }, { status: 404 });

  const body = await req.json().catch(() => null);
  const name = (body?.name ?? pet.name).toString().trim() || pet.name;
  const species = (body?.species ?? pet.species).toString().trim() || pet.species;
  const breed = (body?.breed ?? pet.breed ?? "").toString().trim();
  const color = (body?.color ?? pet.color ?? "").toString().trim();
  const birthdate = (body?.birthdate ?? pet.birthdate ?? "").toString().trim();
  const notes = (body?.notes ?? pet.notes ?? "").toString().trim();
  const microchip_id = (body?.microchip_id ?? pet.microchip_id).toString().trim() || pet.microchip_id;

  const db = getDb();
  if (microchip_id !== pet.microchip_id) {
    const taken = db
      .prepare("SELECT id FROM pets WHERE microchip_id = ? AND id != ?")
      .get(microchip_id, petId);
    if (taken) {
      return NextResponse.json({ error: "That microchip ID is already registered." }, { status: 409 });
    }
  }

  // Editing details counts as confirming the info is current, so we refresh
  // last_confirmed_at — this clears any 6-month reminder for this pet.
  db.prepare(
    `UPDATE pets SET name=?, species=?, breed=?, color=?, birthdate=?, notes=?, microchip_id=?,
       last_confirmed_at=datetime('now'), updated_at=datetime('now')
     WHERE id=? AND owner_id=?`
  ).run(
    name,
    species,
    breed || null,
    color || null,
    birthdate || null,
    notes || null,
    microchip_id,
    petId,
    ownerId
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ownerId = getSessionOwnerId();
  if (!ownerId) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const petId = Number(params.id);
  const pet = loadOwnedPet(petId, ownerId);
  if (!pet) return NextResponse.json({ error: "Pet not found." }, { status: 404 });

  getDb().prepare("DELETE FROM pets WHERE id = ? AND owner_id = ?").run(petId, ownerId);
  return NextResponse.json({ ok: true });
}
