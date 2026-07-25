import { currentUser } from "@/lib/auth";
import { createCreation, tagFor } from "@/lib/creations";
import { parseGeo } from "@/lib/geo";
import { META_KEYS } from "@/lib/png";
import { planFor } from "@/lib/plans";
import { baseUrl, SITE_NAME, WATERMARK_DOMAIN } from "@/lib/site";
import { isTemplateId, templateById } from "@/lib/templates";
import { recordExport, usageFor } from "@/lib/usage";

/**
 * Mints a content ID for an export and returns the metadata block the browser
 * should embed in the file.
 *
 * The image itself never comes here: the canvas is already in the browser, so
 * uploading it only to hand it straight back would waste bandwidth for no gain.
 * The quota is what the server owns, and the quota is checked here.
 */
export async function POST(request: Request) {
  const user = await currentUser();
  if (!user) {
    return Response.json({ error: "Sign in to export." }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!isTemplateId(body.template)) {
    return Response.json({ error: "Unknown template." }, { status: 400 });
  }

  const usage = usageFor(user);
  if (usage.exhausted) {
    return Response.json(
      {
        error: "You've used every export on your plan this month.",
        code: "quota_exceeded",
        usage: { used: usage.used, limit: usage.limit, resetsAt: usage.periodEnd },
      },
      { status: 402 },
    );
  }

  const template = templateById(body.template);
  const title =
    typeof body.title === "string" && body.title.trim()
      ? body.title.trim().slice(0, 120)
      : (template?.name ?? "Untitled");

  // Location is only ever stored when the creator explicitly opted in, and
  // `parseGeo` coarsens it before it reaches the database.
  const geo = body.geoConsent === true ? parseGeo(body.geo) : null;

  const creation = createCreation({
    userId: user.id,
    template: body.template,
    title,
    geo,
  });
  recordExport(user.id, creation.id);

  const plan = planFor(user.plan);
  const shareUrl = `${baseUrl(request.url)}/c/${creation.code}`;
  const after = usageFor(user);

  return Response.json({
    code: creation.code,
    shareUrl,
    watermark: {
      code: creation.code,
      handle: user.display_name,
      domain: WATERMARK_DOMAIN,
      minimal: plan.watermarkRemovable,
    },
    metadata: {
      [META_KEYS.contentId]: creation.code,
      [META_KEYS.url]: shareUrl,
      [META_KEYS.creator]: user.display_name,
      [META_KEYS.created]: creation.created_at,
      [META_KEYS.template]: creation.template,
      [META_KEYS.tag]: tagFor(creation),
      [META_KEYS.place]: geo?.label ?? "",
      [META_KEYS.geo]: geo ? `${geo.lat.toFixed(1)},${geo.lon.toFixed(1)}` : "",
      [META_KEYS.geoPrecision]: geo ? String(geo.precisionKm) : "",
      [META_KEYS.software]: SITE_NAME,
      [META_KEYS.copyright]: `Parody content by ${user.display_name}`,
    },
    usage: { used: after.used, limit: after.limit, remaining: after.remaining },
  });
}
