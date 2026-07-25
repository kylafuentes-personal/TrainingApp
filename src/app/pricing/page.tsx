import { currentUser } from "@/lib/auth";
import { isSandboxBilling } from "@/lib/billing";
import { PLANS, PLAN_ORDER } from "@/lib/plans";
import { PlanButton } from "@/components/plan-button";

export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const user = await currentUser();

  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <div className="text-center">
        <h1 className="text-4xl font-bold tracking-tight">Free until you&apos;re prolific</h1>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Five exports a month costs nothing. Pay only once you&apos;re posting enough that it
          matters.
        </p>
      </div>

      {isSandboxBilling() ? (
        <p className="mx-auto mt-8 max-w-xl rounded-xl border border-border bg-surface px-4 py-3 text-center text-xs text-muted">
          Sandbox billing is on: plan changes apply instantly and no payment is taken. Set
          STRIPE_SECRET_KEY to switch to real checkout.
        </p>
      ) : null}

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {PLAN_ORDER.map((planId) => {
          const plan = PLANS[planId];
          const current = user?.plan === plan.id;
          const featured = plan.id === "creator";

          return (
            <div
              key={plan.id}
              className={`card flex flex-col ${featured ? "border-accent" : ""}`}
            >
              {featured ? (
                <span className="mb-3 self-start rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">
                  Most picked
                </span>
              ) : null}

              <h2 className="text-lg font-bold">{plan.name}</h2>
              <p className="mt-1 text-sm text-muted">{plan.blurb}</p>

              <p className="mt-5 text-3xl font-bold tracking-tight">
                ${plan.priceMonthly}
                <span className="text-sm font-normal text-muted">/mo</span>
              </p>

              <ul className="mt-5 space-y-2 text-sm text-muted">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <span className="text-lime">✓</span>
                    {feature}
                  </li>
                ))}
              </ul>

              <div className="mt-6 pt-2">
                <PlanButton plan={plan.id} signedIn={Boolean(user)} current={current} />
              </div>
            </div>
          );
        })}
      </div>

      <p className="mx-auto mt-10 max-w-2xl text-center text-xs text-muted">
        Every export on every plan carries a visible content ID. Studio can shrink the mark, but no
        plan removes it — the mark is how the attribution system works, and how a viewer can tell a
        prank from the real thing.
      </p>
    </div>
  );
}
