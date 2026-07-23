import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionOwnerId } from "@/lib/auth";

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

  const db = getDb();
  const taken = db.prepare("SELECT id FROM pets WHERE microchip_id = ?").get(microchip_id);
  if (taken) {
    return NextResponse.json(
      { error: "That microchip ID is already registered." },
      { status: 409 }
    );
  }

  const result = db
    .prepare(
      `INSERT INTO pets (owner_id, name, species, breed, color, birthdate, microchip_id, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      ownerId,
      name,
      species,
      breed || null,
      color || null,
      birthdate || null,
      microchip_id,
      notes || null
    );

  return NextResponse.json({ ok: true, id: Number(result.lastInsertRowid) });
}
