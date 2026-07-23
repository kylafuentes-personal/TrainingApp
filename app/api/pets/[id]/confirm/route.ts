import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionOwnerId } from "@/lib/auth";

/** "Confirm info is current" — resets the 6-month reminder clock for this pet. */
export async function POST(_req: Request, { params }: { params: { id: string } }) {
  const ownerId = getSessionOwnerId();
  if (!ownerId) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const petId = Number(params.id);
  const result = getDb()
    .prepare(
      "UPDATE pets SET last_confirmed_at=datetime('now'), updated_at=datetime('now') WHERE id=? AND owner_id=?"
    )
    .run(petId, ownerId);

  if (result.changes === 0) {
    return NextResponse.json({ error: "Pet not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
