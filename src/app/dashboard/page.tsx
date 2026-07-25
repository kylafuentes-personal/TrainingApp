import Link from "next/link";
import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { isSandboxBilling } from "@/lib/billing";
import { listCreations, totalViews } from "@/lib/creations";
import { formatGeo } from "@/lib/geo";
import { WATERMARK_DOMAIN } from "@/lib/site";
import { usageFor } from "@/lib/usage";

export default async function DashboardPage(props: PageProps<"/dashboard">) {
  const user = await currentUser();
  if (!user) redirect("/signin?next=/dashboard");

  const { upgraded } = await props.searchParams;
  const usage = usageFor(user);
  const creations = listCreations(user.id);
  const views = totalViews(user.id);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your stuff</h1>
          <p className="mt-2 text-muted">
            Signed in as {user.email} · {usage.plan.name} plan
          </p>
        </div>
        <Link href="/studio" className="btn-primary">
          Make something
        </Link>
      </div>

      {upgraded ? (
        <p className="mt-6 rounded-xl border border-lime/30 bg-lime/5 px-4 py-3 text-sm text-lime">
          You&apos;re on {usage.plan.name}.
          {isSandboxBilling() ? " (Sandbox billing — no payment was taken.)" : ""}
        </p>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <Stat
          label="Exports this month"
          value={usage.limit === null ? `${usage.used}` : `${usage.used} / ${usage.limit}`}
          hint={
            usage.limit === null
              ? "Unlimited"
              : `Resets ${new Date(usage.periodEnd).toLocaleDateString()}`
          }
        />
        <Stat label="Creations" value={String(creations.length)} hint="All time" />
        <Stat label="Attribution views" value={String(views)} hint="Watermark link visits" />
      </div>

      <h2 className="mt-12 text-lg font-semibold">Creations</h2>

      {creations.length === 0 ? (
        <div className="card mt-4 text-sm text-muted">
          Nothing here yet.{" "}
          <Link href="/studio" className="text-foreground underline">
            Go make a prank
          </Link>
          .
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-y-2 text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-2">Content ID</th>
                <th className="px-4 py-2">Title</th>
                <th className="px-4 py-2">Made</th>
                <th className="px-4 py-2">Place</th>
                <th className="px-4 py-2 text-right">Views</th>
              </tr>
            </thead>
            <tbody>
              {creations.map((creation) => (
                <tr key={creation.id} className="bg-surface">
                  <td className="rounded-l-xl border-y border-l border-border px-4 py-3">
                    <Link
                      href={`/dashboard/${creation.code}`}
                      className="font-mono text-foreground hover:text-accent"
                    >
                      {creation.code}
                    </Link>
                    <div className="text-xs text-muted">
                      {WATERMARK_DOMAIN}/c/{creation.code}
                    </div>
                  </td>
                  <td className="border-y border-border px-4 py-3">{creation.title}</td>
                  <td className="border-y border-border px-4 py-3 text-muted">
                    {new Date(creation.created_at).toLocaleDateString()}
                  </td>
                  <td className="border-y border-border px-4 py-3 text-muted">
                    {formatGeo(creation) ?? "—"}
                  </td>
                  <td className="rounded-r-xl border-y border-r border-border px-4 py-3 text-right font-semibold">
                    {creation.views}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <div className="card">
      <p className="label">{label}</p>
      <p className="text-3xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}
