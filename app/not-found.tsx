import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-5 py-24 text-center">
      <div className="text-6xl">🐾</div>
      <h1 className="mt-4 text-2xl font-extrabold text-slate-900">This trail went cold</h1>
      <p className="mt-2 text-slate-600">We couldn’t find that page. Let’s head back home.</p>
      <Link href="/" className="btn-primary mt-6">
        Back to safety
      </Link>
    </div>
  );
}
