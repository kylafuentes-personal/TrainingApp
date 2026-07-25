import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { getCreationByCode, referrerBreakdown, tagFor } from "@/lib/creations";
import { formatGeo } from "@/lib/geo";
import { templateById } from "@/lib/templates";
import { WATERMARK_DOMAIN } from "@/lib/site";

export default async function CreationPage(props: PageProps<"/dashboard/[code]">) {
  const user = await currentUser();
  if (!user) redirect("/signin?next=/dashboard");

  const { code } = await props.params;
  const creation = getCreationByCode(code);
  // Treat someone else's creation as missing rather than forbidden, so this
  // page can't be used to probe which content IDs exist.
  if (!creation || creation.user_id !== user.id) notFound();

  const breakdown = referrerBreakdown(creation.id);
  const views = breakdown.reduce((total, entry) => total + entry.views, 0);
  const place = formatGeo(creation);

  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <Link href="/dashboard" className="text-sm text-muted hover:text-foreground">
        ← Dashboard
      </Link>

      <h1 className="mt-6 text-3xl font-bold tracking-tight">{creation.title}</h1>
      <p className="mt-2 font-mono text-sm text-muted">
        {WATERMARK_DOMAIN}/c/{creation.code}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="card">
          <p className="label">Views</p>
          <p className="text-3xl font-bold">{views}</p>
        </div>
        <div className="card">
          <p className="label">Template</p>
          <p className="text-lg font-semibold">
            {templateById(creation.template)?.name ?? creation.template}
          </p>
        </div>
        <div className="card">
          <p className="label">Tagged near</p>
          <p className="text-lg font-semibold">{place ?? "Not tagged"}</p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Where the views came from</h2>
      {breakdown.length === 0 ? (
        <p className="card mt-3 text-sm text-muted">
          Nobody has followed this watermark yet. Views land here when someone opens the link
          printed on the image.
        </p>
      ) : (
        <ul className="mt-3 space-y-2">
          {breakdown.map((entry) => (
            <li
              key={entry.referrer}
              className="flex items-center justify-between rounded-xl border border-border bg-surface px-4 py-3 text-sm"
            >
              <span className="text-muted">{entry.referrer}</span>
              <span className="font-semibold">{entry.views}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="card mt-10 space-y-2 text-sm">
        <p className="label">Provenance</p>
        <p className="text-muted">
          Files exported from this creation carry content ID{" "}
          <span className="font-mono text-foreground">{creation.code}</span> and signature{" "}
          <span className="font-mono text-foreground">{tagFor(creation)}</span> in their metadata.
          Check any file against those on the{" "}
          <Link href="/verify" className="text-foreground underline">
            verify page
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
