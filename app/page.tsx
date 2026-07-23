import Link from "next/link";
import { getCurrentOwner } from "@/lib/auth";

function Feature({ icon, title, children }: { icon: string; title: string; children: React.ReactNode }) {
  return (
    <div className="card">
      <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-brand-100 text-2xl">{icon}</div>
      <h3 className="mb-1 text-lg font-bold text-slate-900">{title}</h3>
      <p className="text-sm leading-relaxed text-slate-600">{children}</p>
    </div>
  );
}

function Step({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-4">
      <div className="grid h-9 w-9 flex-none place-items-center rounded-full bg-brand-500 font-bold text-white">
        {n}
      </div>
      <div>
        <h4 className="font-semibold text-slate-900">{title}</h4>
        <p className="text-sm text-slate-600">{children}</p>
      </div>
    </div>
  );
}

export default async function HomePage() {
  const owner = await getCurrentOwner();
  const primaryHref = owner ? "/dashboard" : "/register";
  const primaryLabel = owner ? "Go to my pets" : "Register my pet";

  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-8 pt-14 sm:pt-20">
        <div className="grid items-center gap-10 md:grid-cols-2">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
              🐾 Peace of mind in a grain of rice
            </span>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-5xl">
              Keep your best friend{" "}
              <span className="text-brand-500">safe, found, and close.</span>
            </h1>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-slate-600">
              A microchip is a tiny, permanent ID for your pet. PetChip is the friendly home for
              that chip — register it, keep your details current, and if your buddy ever wanders
              off, mark them lost in a single tap.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={primaryHref} className="btn-primary text-base">
                {primaryLabel}
              </Link>
              <Link href="/found" className="btn-secondary text-base">
                I found a pet
              </Link>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              No microchip yet? You can still explore — try the demo login on the sign-in page.
            </p>
          </div>

          {/* Friendly hero card */}
          <div className="relative">
            <div className="card mx-auto max-w-sm">
              <div className="flex items-center gap-3">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-3xl">🐶</div>
                <div>
                  <p className="font-bold text-slate-900">Biscuit</p>
                  <p className="text-sm text-slate-500">Golden Retriever · Chip #985…7781</p>
                </div>
                <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-paw-100 px-3 py-1 text-xs font-semibold text-paw-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-paw-500" /> Safe
                </span>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                {[
                  { k: "Registered", v: "✅" },
                  { k: "Info fresh", v: "🗓️" },
                  { k: "Nearby", v: "📡" },
                ].map((x) => (
                  <div key={x.k} className="rounded-2xl bg-brand-50 py-3">
                    <div className="text-xl">{x.v}</div>
                    <div className="mt-1 text-[11px] font-medium text-slate-500">{x.k}</div>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-2xl bg-paw-50 p-3 text-center text-sm text-paw-700">
                “Reunited within the hour.” — a very happy pet parent
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What the microchip does for you */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-extrabold text-slate-900">What your microchip does for you</h2>
          <p className="mt-2 text-slate-600">
            The chip is just the ID. PetChip turns it into everything below — no tech skills needed.
          </p>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <Feature icon="📝" title="Register in minutes">
            Link your pet to their microchip and add your contact info. That connection is what lets
            a shelter reunite you — an unregistered chip can’t.
          </Feature>
          <Feature icon="🚨" title="Mark your pet lost">
            One tap flips your pet to “lost.” Anyone who finds them can look up the chip here and
            reach you right away, while your details stay private the rest of the time.
          </Feature>
          <Feature icon="✏️" title="Update details anytime">
            New phone number? Moved house? Change it in seconds so your chip always points home.
          </Feature>
          <Feature icon="📡" title="See them nearby">
            A friendly proximity view shows your pet within about a 10&nbsp;ft radius (a simulated
            companion-tag feature) so a backyard search feels a little less scary.
          </Feature>
          <Feature icon="🗓️" title="Six-month check-ins">
            We’ll gently remind you twice a year to confirm your info is still current — the #1 reason
            reunions fail is out-of-date contact details.
          </Feature>
          <Feature icon="🔒" title="Private by default">
            Your contact info is only revealed when you’ve marked your pet lost. Otherwise it stays
            tucked safely away.
          </Feature>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="card mx-auto max-w-3xl">
          <h2 className="mb-6 text-2xl font-extrabold text-slate-900">How it works</h2>
          <div className="grid gap-6 sm:grid-cols-2">
            <Step n={1} title="Create your free account">
              Just your name, email, and a password. That’s it.
            </Step>
            <Step n={2} title="Register your pet’s chip">
              Add your pet and their microchip number from the vet or shelter paperwork.
            </Step>
            <Step n={3} title="Keep details fresh">
              Confirm your info whenever life changes — we’ll nudge you every 6 months too.
            </Step>
            <Step n={4} title="Relax — and act fast if needed">
              If your pet goes missing, mark them lost so finders can reach you instantly.
            </Step>
          </div>
          <div className="mt-7">
            <Link href={primaryHref} className="btn-primary">
              {primaryLabel}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
