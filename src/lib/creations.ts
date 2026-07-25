import { db, row, rows } from "@/lib/db";
import { contentTag, newCode, newId } from "@/lib/ids";
import type { CoarseGeo } from "@/lib/geo";

export type Creation = {
  id: string;
  code: string;
  user_id: string;
  template: string;
  title: string;
  created_at: string;
  geo_label: string | null;
  geo_lat: number | null;
  geo_lon: number | null;
  geo_precision_km: number | null;
};

export type CreationWithStats = Creation & { views: number; last_seen_at: string | null };

export function createCreation(params: {
  userId: string;
  template: string;
  title: string;
  geo: CoarseGeo | null;
}): Creation {
  const id = newId();
  const now = new Date().toISOString();

  // Codes are random and unique-constrained; retry on the (vanishingly rare)
  // collision rather than failing the user's export.
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = newCode();
    try {
      db()
        .prepare(
          `INSERT INTO creations
             (id, code, user_id, template, title, created_at, geo_label, geo_lat, geo_lon, geo_precision_km)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          id,
          code,
          params.userId,
          params.template,
          params.title,
          now,
          params.geo?.label ?? null,
          params.geo?.lat ?? null,
          params.geo?.lon ?? null,
          params.geo?.precisionKm ?? null,
        );
      const created = getCreationById(id);
      if (created) return created;
    } catch (error) {
      const message = error instanceof Error ? error.message : "";
      if (!message.includes("UNIQUE")) throw error;
    }
  }
  throw new Error("Could not allocate a content ID");
}

export function getCreationById(id: string): Creation | null {
  return row<Creation>(db().prepare("SELECT * FROM creations WHERE id = ?").get(id));
}

export function getCreationByCode(code: string): Creation | null {
  return row<Creation>(
    db().prepare("SELECT * FROM creations WHERE code = ?").get(code.toUpperCase()),
  );
}

export function listCreations(userId: string, limit = 50): CreationWithStats[] {
  return rows<CreationWithStats>(
    db()
      .prepare(
        `SELECT c.*,
                COUNT(e.id)      AS views,
                MAX(e.occurred_at) AS last_seen_at
         FROM creations c
         LEFT JOIN attribution_events e ON e.creation_id = c.id
         WHERE c.user_id = ?
         GROUP BY c.id
         ORDER BY c.created_at DESC
         LIMIT ?`,
      )
      .all(userId, limit),
  );
}

export function tagFor(creation: Creation): string {
  return contentTag(creation.code, creation.user_id, creation.created_at);
}

export function recordAttributionEvent(params: {
  creationId: string;
  source: string;
  referrer: string | null;
  country: string | null;
}): void {
  db()
    .prepare(
      `INSERT INTO attribution_events (id, creation_id, occurred_at, source, referrer, country)
       VALUES (?, ?, ?, ?, ?, ?)`,
    )
    .run(
      newId(),
      params.creationId,
      new Date().toISOString(),
      params.source,
      params.referrer,
      params.country,
    );
}

export type ReferrerBreakdown = { referrer: string; views: number };

export function referrerBreakdown(creationId: string): ReferrerBreakdown[] {
  return rows<ReferrerBreakdown>(
    db()
      .prepare(
        `SELECT COALESCE(NULLIF(referrer, ''), 'direct / typed in') AS referrer,
                COUNT(*) AS views
         FROM attribution_events
         WHERE creation_id = ?
         GROUP BY referrer
         ORDER BY views DESC`,
      )
      .all(creationId),
  );
}

export function totalViews(userId: string): number {
  const result = db()
    .prepare(
      `SELECT COUNT(*) AS n
       FROM attribution_events e
       JOIN creations c ON c.id = e.creation_id
       WHERE c.user_id = ?`,
    )
    .get(userId) as { n: number };
  return Number(result?.n ?? 0);
}
