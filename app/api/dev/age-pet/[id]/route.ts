import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionOwnerId } from "@/lib/auth";

/**
 * Development-only helper: back-dates a pet's last_confirmed_at so you can see
 * the 6-month reminder banner without waiting half a year. Disabled in production.
 *   POST /api/dev/age-pet/<id>?days=200
 */
export async function POST(req: Request, { params }: { params: { id: string } }) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production." }, { status: 403 });
  }
  const ownerId = getSessionOwnerId();
  if (!ownerId) return NextResponse.json({ error: "Please log in first." }, { status: 401 });

  const days = Number(new URL(req.url).searchParams.get("days") || 200);
  const petId = Number(params.id);
  const result = getDb()
    .prepare(
      "UPDATE pets SET last_confirmed_at=datetime('now', ?) WHERE id=? AND owner_id=?"
    )
    .run(`-${days} days`, petId, ownerId);

  if (result.changes === 0) {
    return NextResponse.json({ error: "Pet not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, aged_days: days });
}
