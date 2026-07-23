import type { PetStatus } from "@/lib/db";

export function StatusBadge({ status }: { status: PetStatus }) {
  if (status === "lost") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
        Reported lost
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-paw-100 px-3 py-1 text-xs font-semibold text-paw-700">
      <span className="h-1.5 w-1.5 rounded-full bg-paw-500" />
      Safe at home
    </span>
  );
}
