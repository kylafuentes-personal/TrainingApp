import Link from "next/link";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getUserById } from "@/lib/auth";
import { getCreationByCode, recordAttributionEvent } from "@/lib/creations";
import { formatGeo } from "@/lib/geo";
import { templateById } from "@/lib/templates";
import { SITE_NAME } from "@/lib/site";

/**
 * The public end of the watermark: whatever is printed on the image resolves
 * here. Each visit is logged against the creation, which is what turns "this
 * meme is going around" into attribution data the creator can actually see.
 */
export default async function AttributionPage(props: PageProps<"/c/[code]">) {
  const { code } = await props.params;
  const creation = getCreationByCode(code);
  if (!creation) notFound();

  const headerList = await headers();
  const referrer = headerList.get("referer");

  recordAttributionEvent({
    creationId: creation.id,
    source: "landing",
    // Store the origin only. The full URL of a referring page is more than we
    // need for attribution and more than a visitor expects us to keep.
    referrer: referrer ? safeOrigin(referrer) : null,
    // Populated by most CDNs; absent when self-hosted, which is fine.
    country: headerList.get("x-vercel-ip-country") ?? headerList.get("cf-ipcountry"),
  });

  const creator = getUserById(creation.user_id);
  const template = templateById(creation.template);
  const place = formatGeo(creation);

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="card space-y-6">
        <div>
          <span className="pill">Content ID {creation.code}</span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">{creation.title}</h1>
          <p className="mt-2 text-muted">
            A prank made with {SITE_NAME}. It&apos;s parody — it isn&apos;t a real screenshot of
            anything.
          </p>
        </div>

        <dl className="grid gap-4 border-t border-border pt-6 text-sm sm:grid-cols-2">
          <div>
            <dt className="label">Made by</dt>
            <dd>{creator?.display_name ?? "Unknown"}</dd>
          </div>
          <div>
            <dt className="label">Made with</dt>
            <dd>{template?.name ?? creation.template}</dd>
          </div>
          <div>
            <dt className="label">Created</dt>
            <dd>{new Date(creation.created_at).toLocaleDateString()}</dd>
          </div>
          {place ? (
            <div>
              <dt className="label">Tagged near</dt>
              <dd>{place}</dd>
            </div>
          ) : null}
        </dl>

        <div className="flex flex-wrap gap-3 border-t border-border pt-6">
          <Link href="/studio" className="btn-primary">
            Make your own
          </Link>
          <Link href="/verify" className="btn-ghost">
            Verify a file
          </Link>
        </div>
      </div>
    </div>
  );
}

function safeOrigin(value: string): string | null {
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}
