import Link from "next/link";
import { getCurrentOwner } from "@/lib/auth";
import { Logo } from "./Logo";
import { LogoutButton } from "./LogoutButton";

export async function Nav() {
  const owner = await getCurrentOwner();
  return (
    <header className="sticky top-0 z-30 border-b border-brand-100/70 bg-brand-50/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link href="/" aria-label="PetChip home">
          <Logo className="text-lg" />
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/found" className="btn-ghost">
            Found a pet?
          </Link>
          {owner ? (
            <>
              <Link href="/dashboard" className="btn-ghost hidden sm:inline-flex">
                My pets
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">
                Log in
              </Link>
              <Link href="/register" className="btn-primary">
                Get started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
