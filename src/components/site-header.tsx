import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { signOutAction } from "@/app/actions/auth";
import { SITE_NAME } from "@/lib/site";

export async function SiteHeader() {
  const user = await currentUser();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-6 px-6 py-4">
        <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
          <span className="rounded-md bg-accent px-1.5 py-0.5 text-sm text-white">PW</span>
          <span>{SITE_NAME}</span>
        </Link>

        <div className="hidden items-center gap-5 text-sm text-muted sm:flex">
          <Link href="/studio" className="hover:text-foreground">
            Studio
          </Link>
          <Link href="/pricing" className="hover:text-foreground">
            Pricing
          </Link>
          <Link href="/verify" className="hover:text-foreground">
            Verify
          </Link>
        </div>

        <div className="ml-auto flex items-center gap-3 text-sm">
          {user ? (
            <>
              <Link href="/dashboard" className="text-muted hover:text-foreground">
                {user.display_name}
              </Link>
              <form action={signOutAction}>
                <button type="submit" className="btn-ghost">
                  Sign out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/signin" className="text-muted hover:text-foreground">
                Sign in
              </Link>
              <Link href="/signup" className="btn-primary">
                Start free
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
