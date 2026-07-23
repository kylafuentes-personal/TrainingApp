export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 font-extrabold tracking-tight ${className}`}>
      <span className="grid h-8 w-8 place-items-center rounded-2xl bg-brand-500 text-white shadow-soft">
        {/* paw */}
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <circle cx="6" cy="10" r="2.1" />
          <circle cx="10.5" cy="6.5" r="2.1" />
          <circle cx="15" cy="6.5" r="2.1" />
          <circle cx="18.5" cy="10" r="2.1" />
          <path d="M12 12.5c-2.7 0-5 2-5 4.3 0 1.8 1.5 2.7 3 2.7 1 0 1.4-.4 2-.4s1 .4 2 .4c1.5 0 3-.9 3-2.7 0-2.3-2.3-4.3-5-4.3Z" />
        </svg>
      </span>
      <span className="text-slate-900">Pet<span className="text-brand-500">Chip</span></span>
    </span>
  );
}
