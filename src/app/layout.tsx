import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SITE_NAME } from "@/lib/site";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: `${SITE_NAME} — make the joke, get the credit`,
  description:
    "Make prank-ready images, download them, post them anywhere. Every export carries a content ID so you can prove the joke was yours.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-border px-6 py-8 text-xs text-muted">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
            <span>
              {SITE_NAME} — parody and prank content only. Every export is watermarked as a prank.
            </span>
            <span>Don&apos;t make anything that impersonates a real person or business.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
