"use client";

import Link from "next/link";
import { useActionState } from "react";
import { changePlanAction } from "@/app/actions/billing";
import { emptyCheckoutState } from "@/lib/form-state";
import type { PlanId } from "@/lib/plans";

export function PlanButton({
  plan,
  signedIn,
  current,
}: {
  plan: PlanId;
  signedIn: boolean;
  current: boolean;
}) {
  const [state, formAction, pending] = useActionState(changePlanAction, emptyCheckoutState);

  if (current) {
    return (
      <span className="btn-ghost w-full cursor-default opacity-70">Current plan</span>
    );
  }

  if (!signedIn) {
    return (
      <Link href={`/signup?next=/pricing`} className="btn-primary w-full">
        {plan === "free" ? "Start free" : "Sign up to upgrade"}
      </Link>
    );
  }

  return (
    <form action={formAction}>
      <input type="hidden" name="plan" value={plan} />
      <button
        type="submit"
        disabled={pending}
        className={plan === "free" ? "btn-ghost w-full" : "btn-primary w-full"}
      >
        {pending ? "Switching…" : plan === "free" ? "Downgrade" : "Choose this"}
      </button>
      {state.error ? <p className="mt-2 text-xs text-accent">{state.error}</p> : null}
    </form>
  );
}
