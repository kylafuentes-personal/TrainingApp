import nodemailer from "nodemailer";
import { getDb, type Pet, type Owner } from "./db";

/** Reminder cadence: pet parents should re-confirm their info every 6 months. */
export const REMINDER_DAYS = 182;

/** Days since an ISO date-ish string (SQLite `datetime('now')` format). */
export function daysSince(dateStr: string): number {
  const then = new Date(dateStr.replace(" ", "T") + "Z").getTime();
  if (Number.isNaN(then)) return 0;
  return Math.floor((Date.now() - then) / (1000 * 60 * 60 * 24));
}

/** True when a pet's info hasn't been confirmed in >= REMINDER_DAYS. */
export function isStale(lastConfirmedAt: string): boolean {
  return daysSince(lastConfirmedAt) >= REMINDER_DAYS;
}

export type StaleRecord = { pet: Pet; owner: Owner; daysStale: number };

/** All pets whose owner info is due for a 6-month refresh, with their owners. */
export function findStalePets(): StaleRecord[] {
  const rows = getDb()
    .prepare(
      `SELECT p.*, o.name AS o_name, o.email AS o_email, o.phone AS o_phone
       FROM pets p JOIN owners o ON o.id = p.owner_id`
    )
    .all() as (Pet & { o_name: string; o_email: string; o_phone: string | null })[];

  const results: StaleRecord[] = [];
  for (const r of rows) {
    if (!isStale(r.last_confirmed_at)) continue;
    const { o_name, o_email, o_phone, ...pet } = r;
    results.push({
      pet: pet as Pet,
      owner: {
        id: pet.owner_id,
        name: o_name,
        email: o_email,
        phone: o_phone,
        password_hash: "",
        created_at: "",
        updated_at: "",
      },
      daysStale: daysSince(r.last_confirmed_at),
    });
  }
  return results;
}

function smtpConfigured(): boolean {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

/**
 * Sends a 6-month reminder email. When SMTP env vars are not configured this
 * cleanly no-ops (logs to the console) so the app works out of the box.
 * Returns true if an email was actually sent.
 */
export async function sendReminderEmail(record: StaleRecord): Promise<boolean> {
  const { owner, pet } = record;
  if (!smtpConfigured()) {
    console.log(
      `[reminders] (email skipped — SMTP not configured) would remind ${owner.email} about ${pet.name}`
    );
    return false;
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || "PetChip <hello@petchip.example>",
    to: owner.email,
    subject: `Is ${pet.name}'s microchip info still up to date? 🐾`,
    text:
      `Hi ${owner.name},\n\n` +
      `It's been about 6 months since you last confirmed ${pet.name}'s details. ` +
      `Keeping your contact info current is the single best way to get ${pet.name} home fast if they ever go missing.\n\n` +
      `Take a quick look and confirm everything's right — it only takes a minute.\n\n` +
      `With love,\nThe PetChip team`,
  });
  return true;
}
