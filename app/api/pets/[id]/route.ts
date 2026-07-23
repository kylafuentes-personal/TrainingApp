import { NextResponse } from "next/server";
import { one, run, type Pet } from "@/lib/db";
import { getSessionOwnerId } from "@/lib/auth";
import { normalizePhoto } from "@/lib/photos";

/** Load a pet only if it belongs to the current owner. */
function loadOwnedPet(petId: number, ownerId: number): Promise<Pet | null> {
  return one<Pet>("SELECT * FROM pets WHERE id = ? AND owner_id = ?", [petId, ownerId]);
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const ownerId = getSessionOwnerId();
  if (!ownerId) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const petId = Number(params.id);
  const pet = await loadOwnedPet(petId, ownerId);
  if (!pet) return NextResponse.json({ error: "Pet not found." }, { status: 404 });

  const body = await req.json().catch(() => null);
  const name = (body?.name ?? pet.name).toString().trim() || pet.name;
  const species = (body?.species ?? pet.species).toString().trim() || pet.species;
  const breed = (body?.breed ?? pet.breed ?? "").toString().trim();
  const color = (body?.color ?? pet.color ?? "").toString().trim();
  const birthdate = (body?.birthdate ?? pet.birthdate ?? "").toString().trim();
  const notes = (body?.notes ?? pet.notes ?? "").toString().trim();
  const microchip_id = (body?.microchip_id ?? pet.microchip_id).toString().trim() || pet.microchip_id;

  // Only touch the photo when the client actually sent the field.
  const photo = "photo_url" in (body ?? {}) ? normalizePhoto(body.photo_url) : { ok: true as const, value: pet.photo_url };
  if (!photo.ok) {
    return NextResponse.json({ error: photo.error }, { status: 400 });
  }

  if (microchip_id !== pet.microchip_id) {
    const taken = await one<{ id: number }>(
      "SELECT id FROM pets WHERE microchip_id = ? AND id != ?",
      [microchip_id, petId]
    );
    if (taken) {
      return NextResponse.json({ error: "That microchip ID is already registered." }, { status: 409 });
    }
  }

  // Editing details counts as confirming the info is current, so we refresh
  // last_confirmed_at — this clears any 6-month reminder for this pet.
  await run(
    `UPDATE pets SET name=?, species=?, breed=?, color=?, birthdate=?, notes=?, microchip_id=?, photo_url=?,
       last_confirmed_at=datetime('now'), updated_at=datetime('now')
     WHERE id=? AND owner_id=?`,
    [name, species, breed || null, color || null, birthdate || null, notes || null, microchip_id, photo.value, petId, ownerId]
  );

  return NextResponse.json({ ok: true });
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const ownerId = getSessionOwnerId();
  if (!ownerId) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const petId = Number(params.id);
  const pet = await loadOwnedPet(petId, ownerId);
  if (!pet) return NextResponse.json({ error: "Pet not found." }, { status: 404 });

  await run("DELETE FROM pets WHERE id = ? AND owner_id = ?", [petId, ownerId]);
  return NextResponse.json({ ok: true });
}
