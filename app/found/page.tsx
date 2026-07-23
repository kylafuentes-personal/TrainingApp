import { getDb, type Pet, type Owner } from "@/lib/db";

export const dynamic = "force-dynamic";

const EMOJI: Record<string, string> = { Dog: "🐶", Cat: "🐱", Rabbit: "🐰", Bird: "🐦", Other: "🐾" };

type Row = Pet & { o_name: string; o_email: string; o_phone: string | null };

export default function FoundPage({ searchParams }: { searchParams: { chip?: string } }) {
  const chip = (searchParams.chip ?? "").trim();
  let row: Row | undefined;
  if (chip) {
    row = getDb()
      .prepare(
        `SELECT p.*, o.name AS o_name, o.email AS o_email, o.phone AS o_phone
         FROM pets p JOIN owners o ON o.id = p.owner_id WHERE p.microchip_id = ?`
      )
      .get(chip) as Row | undefined;
  }

  return (
    <div className="mx-auto max-w-xl px-5 py-12">
      <div className="text-center">
        <div className="text-5xl">🐾</div>
        <h1 className="mt-3 text-3xl font-extrabold text-slate-900">Found a pet? Thank you.</h1>
        <p className="mt-2 text-slate-600">
          Enter the microchip number (a vet or shelter can scan it) to help this little one get home.
        </p>
      </div>

      <form method="get" className="mt-6 flex flex-col gap-3 sm:flex-row">
        <input
          name="chip"
          defaultValue={chip}
          className="field-input flex-1"
          placeholder="e.g. 985-1120-0043-7781"
          aria-label="Microchip ID"
        />
        <button type="submit" className="btn-primary">Look up</button>
      </form>

      {chip && !row && (
        <div className="card mt-6 text-center">
          <p className="text-lg font-semibold text-slate-900">No match for that chip number</p>
          <p className="mt-1 text-sm text-slate-600">
            Double-check the digits. If it still doesn’t match, please take the pet to a local vet or
            shelter — they can scan the chip and access other registries.
          </p>
        </div>
      )}

      {row && row.status === "lost" && (
        <div className="card mt-6 ring-2 ring-paw-200">
          <div className="flex items-center gap-3">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-100 text-3xl">
              {EMOJI[row.species] || "🐾"}
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{row.name}</p>
              <p className="text-sm text-slate-500">
                {[row.breed, row.color].filter(Boolean).join(" · ") || row.species}
              </p>
            </div>
          </div>
          <div className="mt-4 rounded-2xl bg-paw-50 p-4">
            <p className="text-sm font-semibold text-paw-700">
              This pet is reported lost — their family is looking for them! 💚
            </p>
            <p className="mt-2 text-sm text-slate-700">Please reach out right away:</p>
            <ul className="mt-2 space-y-1 text-sm text-slate-800">
              <li>👤 {row.o_name}</li>
              <li>
                ✉️{" "}
                <a className="font-semibold text-brand-600 hover:underline" href={`mailto:${row.o_email}`}>
                  {row.o_email}
                </a>
              </li>
              {row.o_phone && (
                <li>
                  📞{" "}
                  <a className="font-semibold text-brand-600 hover:underline" href={`tel:${row.o_phone}`}>
                    {row.o_phone}
                  </a>
                </li>
              )}
            </ul>
          </div>
          {row.notes && (
            <p className="mt-3 text-xs text-slate-500">Owner notes: {row.notes}</p>
          )}
        </div>
      )}

      {row && row.status !== "lost" && (
        <div className="card mt-6 text-center">
          <p className="text-lg font-semibold text-slate-900">This pet isn’t reported lost</p>
          <p className="mt-1 text-sm text-slate-600">
            Good news — <strong>{row.name}</strong> is registered and currently marked safe at home.
            To protect the family’s privacy, we only show contact details when a pet is reported lost.
            If you believe they’re lost, please take them to a nearby vet or shelter so they can help.
          </p>
        </div>
      )}
    </div>
  );
}
