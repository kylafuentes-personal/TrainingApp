"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { currentUser } from "@/lib/auth";
import { startCheckout } from "@/lib/billing";
import { PLANS, type PlanId } from "@/lib/plans";
import type { CheckoutState } from "@/lib/form-state";

export async function changePlanAction(
  _prev: CheckoutState,
  formData: FormData,
): Promise<CheckoutState> {
  const user = await currentUser();
  if (!user) redirect("/signin?next=/pricing");

  const requested = String(formData.get("plan") ?? "");
  if (!(requested in PLANS)) return { error: "Unknown plan." };

  const result = await startCheckout(user.id, requested as PlanId);
  if (result.mode === "redirect") redirect(result.url);

  revalidatePath("/dashboard");
  revalidatePath("/pricing");
  redirect("/dashboard?upgraded=1");
}
