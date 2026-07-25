import { db } from "@/lib/db";
import type { PlanId } from "@/lib/plans";

/**
 * Billing seam.
 *
 * The app ships in **sandbox mode**: plan changes apply immediately and no
 * money moves. This keeps the whole product runnable — and testable — without
 * anyone holding a payment-processor account, while confining every real
 * integration point to this one file.
 *
 * To go live with Stripe:
 *   1. `npm install stripe`
 *   2. Set STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET and a price ID per plan.
 *   3. Replace `startCheckout` with `stripe.checkout.sessions.create(...)`,
 *      returning the session URL instead of `null`.
 *   4. Call `applyPlan` from the webhook handler in
 *      `src/app/api/billing/webhook/route.ts` on `checkout.session.completed`
 *      and `customer.subscription.deleted`.
 *
 * `applyPlan` is deliberately the only function that writes to `users.plan`, so
 * the switch to real billing does not touch the rest of the app.
 */

export function isSandboxBilling(): boolean {
  return !process.env.STRIPE_SECRET_KEY;
}

export function applyPlan(userId: string, plan: PlanId, customerId?: string | null): void {
  db()
    .prepare(
      `UPDATE users
         SET plan = ?,
             plan_started_at = ?,
             billing_customer_id = COALESCE(?, billing_customer_id)
       WHERE id = ?`,
    )
    .run(plan, new Date().toISOString(), customerId ?? null, userId);
}

export type CheckoutResult =
  | { mode: "sandbox"; plan: PlanId }
  | { mode: "redirect"; url: string };

export async function startCheckout(userId: string, plan: PlanId): Promise<CheckoutResult> {
  if (isSandboxBilling()) {
    applyPlan(userId, plan);
    return { mode: "sandbox", plan };
  }

  // Real provider goes here — see the note at the top of this file.
  throw new Error(
    "STRIPE_SECRET_KEY is set but the Stripe checkout call has not been wired up yet.",
  );
}
