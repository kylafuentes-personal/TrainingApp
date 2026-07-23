import { NextResponse } from "next/server";
import { findStalePets, sendReminderEmail } from "@/lib/reminders";

/**
 * Scans for pets whose owner info hasn't been confirmed in ~6 months and sends
 * a reminder for each (email if SMTP is configured, otherwise logged).
 *
 * Runs on a schedule via Vercel Cron (see vercel.json), which issues a GET with
 * `Authorization: Bearer <CRON_SECRET>`. You can also POST it manually with
 * header `x-reminders-token: <REMINDERS_TOKEN>`. When neither secret env var is
 * set, the endpoint is open for easy local testing.
 */
function authorized(req: Request): boolean {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.get("authorization") === `Bearer ${cronSecret}`) return true;

  const token = process.env.REMINDERS_TOKEN;
  if (token && req.headers.get("x-reminders-token") === token) return true;

  // Open only when no secret is configured (local dev).
  return !cronSecret && !token;
}

async function handle(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const stale = await findStalePets();
  let emailed = 0;
  for (const record of stale) {
    if (await sendReminderEmail(record)) emailed++;
  }

  return NextResponse.json({
    ok: true,
    checked_at: new Date().toISOString(),
    stale_count: stale.length,
    emails_sent: emailed,
    pets: stale.map((s) => ({
      pet: s.pet.name,
      microchip_id: s.pet.microchip_id,
      owner_email: s.owner.email,
      days_since_confirmed: s.daysStale,
    })),
  });
}

export async function GET(req: Request) {
  return handle(req);
}

export async function POST(req: Request) {
  return handle(req);
}
