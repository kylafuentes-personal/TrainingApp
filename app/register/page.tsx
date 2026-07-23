"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const form = new FormData(e.currentTarget);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        password: form.get("password"),
      }),
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong. Please try again.");
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-5 py-14">
      <div className="card">
        <h1 className="text-2xl font-extrabold text-slate-900">Create your free account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Welcome! Let’s get your pet protected. It takes about a minute.
        </p>

        {error && (
          <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-2.5 text-sm text-rose-700">{error}</p>
        )}

        <form onSubmit={onSubmit} className="mt-5 space-y-4">
          <div>
            <label className="field-label" htmlFor="name">Your name</label>
            <input id="name" name="name" className="field-input" placeholder="Sam Rivera" required />
          </div>
          <div>
            <label className="field-label" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" className="field-input" placeholder="you@example.com" required />
          </div>
          <div>
            <label className="field-label" htmlFor="phone">Phone (optional)</label>
            <input id="phone" name="phone" className="field-input" placeholder="+1 (555) 123-4567" />
          </div>
          <div>
            <label className="field-label" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="field-input" placeholder="At least 8 characters" required minLength={8} />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
