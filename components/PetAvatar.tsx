/**
 * Shows a pet's photo when one is set, otherwise a friendly emoji tile.
 * Plain (no client hooks) so it works in both server and client components.
 */
export function PetAvatar({
  photoUrl,
  emoji,
  size = "h-14 w-14",
  text = "text-3xl",
}: {
  photoUrl: string | null;
  emoji: string;
  size?: string;
  text?: string;
}) {
  if (photoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photoUrl} alt="" className={`${size} rounded-2xl object-cover ring-1 ring-slate-200`} />
    );
  }
  return <div className={`grid ${size} place-items-center rounded-2xl bg-brand-100 ${text}`}>{emoji}</div>;
}
