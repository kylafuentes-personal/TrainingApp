import { VerifyPanel } from "@/components/verify-panel";

export const metadata = {
  title: "Verify a prank file",
};

export default function VerifyPage() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight">Verify</h1>
      <p className="mt-2 text-muted">
        Drop in a PNG you exported, or type the content ID printed on the watermark, and we&apos;ll
        tell you who made it and when.
      </p>
      <div className="mt-8">
        <VerifyPanel />
      </div>
    </div>
  );
}
