import Link from "next/link";
import { TEMPLATES } from "@/lib/templates";
import { PLANS } from "@/lib/plans";
import { WATERMARK_DOMAIN } from "@/lib/site";

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto max-w-6xl px-6 pt-20 pb-16">
        <span className="pill">Make it · Download it · Post it</span>
        <h1 className="mt-6 max-w-3xl text-5xl font-bold leading-[1.05] tracking-tight sm:text-6xl">
          Make the joke.
          <br />
          <span className="text-accent">Keep the credit.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg text-muted">
          Build prank-ready images in the browser, download them, post them wherever you like. Every
          export leaves with its own content ID — printed on the image and written into the file —
          so when it spreads, it still traces back to you.
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/studio" className="btn-primary">
            Open the studio
          </Link>
          <Link href="/pricing" className="btn-ghost">
            See pricing
          </Link>
        </div>

        <p className="mt-6 text-sm text-muted">
          {PLANS.free.exportsPerMonth} free exports a month. No card.
        </p>
      </section>

      <section className="border-y border-border bg-surface/40 px-6 py-16">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-2xl font-bold tracking-tight">Start with a template</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {TEMPLATES.map((template) => (
              <Link
                key={template.id}
                href={`/studio/${template.id}`}
                className="card transition-colors hover:border-accent"
              >
                <h3 className="font-semibold">{template.name}</h3>
                <p className="mt-1 text-sm text-muted">{template.tagline}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-2xl font-bold tracking-tight">How the attribution works</h2>
        <p className="mt-2 max-w-2xl text-muted">
          Three layers, because platforms strip metadata when they re-encode an upload and a
          watermark can be cropped. Any one of them surviving is enough to make the link.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          <Step
            n="1"
            title="A printed content ID"
            body={`Every export carries ${WATERMARK_DOMAIN}/c/ and its code, burned into the pixels. Re-encoding can't remove it.`}
          />
          <Step
            n="2"
            title="A signed metadata block"
            body="Creator, timestamp, template and an HMAC signature are written into the PNG, so you can prove a file is yours."
          />
          <Step
            n="3"
            title="A link that counts visits"
            body="When someone follows the watermark, the visit lands in your dashboard with the platform it came from."
          />
        </div>

        <div className="card mt-8 border-border/70">
          <h3 className="text-sm font-semibold">What this is and isn&apos;t</h3>
          <p className="mt-2 text-sm text-muted">
            This gives you your own attribution and analytics — proof of authorship and a view of
            where your content travels. It is not a payout channel: social platforms don&apos;t pay
            third-party tools for tagged content, and no watermark can make them. What the data is
            genuinely good for is a receipt of authorship, and the reach numbers you need when you
            negotiate a brand deal yourself.
          </p>
        </div>
      </section>
    </div>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <div className="card">
      <span className="grid size-8 place-items-center rounded-full bg-accent-soft text-sm font-bold text-accent">
        {n}
      </span>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-1.5 text-sm text-muted">{body}</p>
    </div>
  );
}
