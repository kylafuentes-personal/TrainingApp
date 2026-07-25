import Link from "next/link";
import { TEMPLATES } from "@/lib/templates";
import { currentUser } from "@/lib/auth";
import { usageFor } from "@/lib/usage";

export default async function StudioPage() {
  const user = await currentUser();
  const usage = user ? usageFor(user) : null;

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Studio</h1>
          <p className="mt-2 text-muted">Pick something to make. Every export gets its own ID.</p>
        </div>
        {usage ? (
          <span className="pill">
            {usage.limit === null
              ? "Unlimited exports"
              : `${usage.remaining} of ${usage.limit} exports left`}
          </span>
        ) : (
          <Link href="/signup" className="btn-primary">
            Start free
          </Link>
        )}
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {TEMPLATES.map((template) => (
          <Link
            key={template.id}
            href={`/studio/${template.id}`}
            className="card group transition-colors hover:border-accent"
          >
            <div
              className="mb-4 grid h-32 place-items-center rounded-xl border border-border bg-surface-2 text-3xl"
              aria-hidden
            >
              {template.id === "chat" ? "💬" : template.id === "meme" ? "🖼️" : "🏆"}
            </div>
            <h2 className="font-semibold group-hover:text-accent">{template.name}</h2>
            <p className="mt-1 text-sm text-muted">{template.tagline}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
