import { NextResponse } from "next/server";
import { findStalePets, sendReminderEmail } from "@/lib/reminders";

/**
 * Scans for pets whose owner info hasn't been confirmed in ~6 months and sends
 * a reminder for each (email if SMTP is configured, otherwise logged).
 *
 * Wire this to a real scheduler (cron / Task Scheduler / a hosting cron) to run
 * it periodically. Protect it by setting REMINDERS_TOKEN and sending the header
 * `x-reminders-token: <value>` — when the env var is unset the endpoint is open
 * for easy local testing.
 */
export async function POST(req: Request) {
  const required = process.env.REMINDERS_TOKEN;
  if (required && req.headers.get("x-reminders-token") !== required) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const stale = findStalePets();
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
