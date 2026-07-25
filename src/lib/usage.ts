import { db } from "@/lib/db";
import { newId } from "@/lib/ids";
import { planFor, type Plan } from "@/lib/plans";
import type { User } from "@/lib/auth";

export type UsageSummary = {
  plan: Plan;
  used: number;
  limit: number | null;
  remaining: number | null;
  periodStart: string;
  periodEnd: string;
  exhausted: boolean;
};

/**
 * Quotas run on calendar months rather than signup anniversaries. It is the
 * behaviour people expect from "5 free a month", and it means the reset date is
 * the same for everyone.
 */
function currentPeriod(now = new Date()): { start: string; end: string } {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
  return { start: start.toISOString(), end: end.toISOString() };
}

export function exportsUsedThisPeriod(userId: string): number {
  const { start, end } = currentPeriod();
  const result = db()
    .prepare(
      `SELECT COUNT(*) AS n FROM usage_events
       WHERE user_id = ? AND kind = 'export' AND occurred_at >= ? AND occurred_at < ?`,
    )
    .get(userId, start, end) as { n: number };
  return Number(result?.n ?? 0);
}

export function usageFor(user: User): UsageSummary {
  const plan = planFor(user.plan);
  const used = exportsUsedThisPeriod(user.id);
  const { start, end } = currentPeriod();
  const limit = plan.exportsPerMonth;
  return {
    plan,
    used,
    limit,
    remaining: limit === null ? null : Math.max(0, limit - used),
    periodStart: start,
    periodEnd: end,
    exhausted: limit !== null && used >= limit,
  };
}

export function recordExport(userId: string, creationId: string): void {
  db()
    .prepare(
      "INSERT INTO usage_events (id, user_id, kind, occurred_at, creation_id) VALUES (?, ?, 'export', ?, ?)",
    )
    .run(newId(), userId, new Date().toISOString(), creationId);
}
