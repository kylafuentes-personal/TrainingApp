"use client";

import Link from "next/link";
import { useActionState } from "react";
import { emptyFormState, type FormState } from "@/lib/form-state";

type Props = {
  mode: "signin" | "signup";
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  next?: string;
};

export function AuthForm({ mode, action, next }: Props) {
  const [state, formAction, pending] = useActionState(action, emptyFormState);
  const isSignUp = mode === "signup";

  return (
    <form action={formAction} className="card w-full max-w-sm space-y-4">
      <div>
        <h1 className="text-xl font-bold">{isSignUp ? "Make an account" : "Welcome back"}</h1>
        <p className="mt-1 text-sm text-muted">
          {isSignUp ? "Five free exports a month, no card." : "Pick up where you left off."}
        </p>
      </div>

      {next ? <input type="hidden" name="next" value={next} /> : null}

      {isSignUp ? (
        <div>
          <label className="label" htmlFor="displayName">
            Handle
          </label>
          <input
            id="displayName"
            name="displayName"
            className="field"
            placeholder="bigmikey"
            autoComplete="nickname"
          />
          <p className="mt-1 text-xs text-muted">Printed on your watermark. Change it any time.</p>
        </div>
      ) : null}

      <div>
        <label className="label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="field"
          autoComplete="email"
        />
      </div>

      <div>
        <label className="label" htmlFor="password">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          className="field"
          autoComplete={isSignUp ? "new-password" : "current-password"}
        />
      </div>

      {state.error ? (
        <p role="alert" className="rounded-lg bg-accent-soft px-3 py-2 text-sm text-accent">
          {state.error}
        </p>
      ) : null}

      <button type="submit" className="btn-primary w-full" disabled={pending}>
        {pending ? "One sec…" : isSignUp ? "Create account" : "Sign in"}
      </button>

      <p className="text-center text-sm text-muted">
        {isSignUp ? (
          <>
            Already have one?{" "}
            <Link href="/signin" className="text-foreground underline">
              Sign in
            </Link>
          </>
        ) : (
          <>
            New here?{" "}
            <Link href="/signup" className="text-foreground underline">
              Make an account
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
