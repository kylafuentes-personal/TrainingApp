import type { Metadata } from "next";
import "./globals.css";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "PetChip — microchip peace of mind for pet parents",
  description:
    "Register your pet's microchip, keep your details current, mark a pet lost in one tap, and bring them home faster.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        <Nav />
        <main>{children}</main>
        <footer className="mx-auto max-w-6xl px-5 py-10 text-sm text-slate-500">
          <p>
            🐾 PetChip is a friendly demo app. A real microchip is a passive ID tag scanned up
            close by a vet or shelter — the live “nearby” tracker here is a simulated companion-tag
            feature for illustration.
          </p>
        </footer>
      </body>
    </html>
  );
}
