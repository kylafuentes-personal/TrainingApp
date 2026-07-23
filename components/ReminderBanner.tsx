import Link from "next/link";
import type { Pet } from "@/lib/db";

/** Shown on the dashboard when one or more pets are due for a 6-month info check. */
export function ReminderBanner({ pets }: { pets: Pet[] }) {
  if (pets.length === 0) return null;
  return (
    <div className="rounded-3xl bg-amber-50 p-5 ring-1 ring-amber-200">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 flex-none place-items-center rounded-2xl bg-amber-100 text-xl">🗓️</div>
        <div>
          <h3 className="font-bold text-amber-900">Time for a quick check-in</h3>
          <p className="mt-0.5 text-sm text-amber-800">
            It’s been about 6 months since you confirmed details for{" "}
            {pets.map((p, i) => (
              <span key={p.id}>
                <Link href={`/pets/${p.id}`} className="font-semibold underline">
                  {p.name}
                </Link>
                {i < pets.length - 1 ? ", " : ""}
              </span>
            ))}
            . Up-to-date info is the best way to get them home fast — please take a peek.
          </p>
        </div>
      </div>
    </div>
  );
}
