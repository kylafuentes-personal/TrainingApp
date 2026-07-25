"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { FormState } from "@/lib/form-state";
import {
  SESSION_COOKIE,
  authenticate,
  currentUser,
  destroySession,
  registerUser,
  sessionCookieOptions,
} from "@/lib/auth";

/** Keeps post-auth redirects on this site — an open redirect here would be free phishing. */
function safeNext(value: FormDataEntryValue | null): string {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const result = await registerUser(
    String(formData.get("email") ?? ""),
    String(formData.get("password") ?? ""),
    String(formData.get("displayName") ?? ""),
  );
  if (!result.ok) return { error: result.error };

  (await cookies()).set(SESSION_COOKIE, result.token, sessionCookieOptions());
  redirect(safeNext(formData.get("next")));
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const result = await authenticate(
    String(formData.get("email") ?? ""),
    String(formData.get("password") ?? ""),
  );
  if (!result.ok) return { error: result.error };

  (await cookies()).set(SESSION_COOKIE, result.token, sessionCookieOptions());
  redirect(safeNext(formData.get("next")));
}

export async function signOutAction(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) destroySession(token);
  store.delete(SESSION_COOKIE);
  redirect("/");
}

/** Server Functions are reachable by direct POST, so every one re-checks auth. */
export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/signin");
  return user;
}
