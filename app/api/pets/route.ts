import { NextResponse } from "next/server";
import { one, run } from "@/lib/db";
import { getSessionOwnerId } from "@/lib/auth";
import { normalizePhoto } from "@/lib/photos";

export async function POST(req: Request) {
  const ownerId = getSessionOwnerId();
  if (!ownerId) {
    return NextResponse.json({ error: "Please log in first." }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const name = (body?.name ?? "").toString().trim();
  const microchip_id = (body?.microchip_id ?? "").toString().trim();
  const species = (body?.species ?? "Dog").toString().trim() || "Dog";
  const breed = (body?.breed ?? "").toString().trim();
  const color = (body?.color ?? "").toString().trim();
  const birthdate = (body?.birthdate ?? "").toString().trim();
  const notes = (body?.notes ?? "").toString().trim();

  if (!name || !microchip_id) {
    return NextResponse.json(
      { error: "A pet name and microchip ID are required." },
      { status: 400 }
    );
  }

  const photo = normalizePhoto(body?.photo_url);
  if (!photo.ok) {
    return NextResponse.json({ error: photo.error }, { status: 400 });
  }

  const taken = await one<{ id: number }>("SELECT id FROM pets WHERE microchip_id = ?", [microchip_id]);
  if (taken) {
    return NextResponse.json(
      { error: "That microchip ID is already registered." },
      { status: 409 }
    );
  }

  const result = await run(
    `INSERT INTO pets (owner_id, name, species, breed, color, birthdate, microchip_id, notes, photo_url)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [ownerId, name, species, breed || null, color || null, birthdate || null, microchip_id, notes || null, photo.value]
  );

  return NextResponse.json({ ok: true, id: result.lastInsertRowid });
}
