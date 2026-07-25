"use client";

import { useState } from "react";

type VerifyResult = {
  metadataPresent?: boolean;
  found?: boolean;
  signatureValid?: boolean;
  tagChecked?: boolean;
  message?: string;
  error?: string;
  creation?: {
    code: string;
    title: string;
    template: string;
    createdAt: string;
    creator: string;
    place: string | null;
    url: string;
  };
};

export function VerifyPanel() {
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [code, setCode] = useState("");

  async function checkFile(file: File) {
    setBusy(true);
    setResult(null);
    const body = new FormData();
    body.append("file", file);
    try {
      const response = await fetch("/api/verify", { method: "POST", body });
      setResult((await response.json()) as VerifyResult);
    } catch {
      setResult({ error: "Couldn't reach the server." });
    } finally {
      setBusy(false);
    }
  }

  async function checkCode(event: React.FormEvent) {
    event.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setResult(null);
    try {
      const response = await fetch(`/api/verify?code=${encodeURIComponent(code.trim())}`);
      setResult((await response.json()) as VerifyResult);
    } catch {
      setResult({ error: "Couldn't reach the server." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="card">
        <label className="label" htmlFor="verify-file">
          Check a file
        </label>
        <input
          id="verify-file"
          type="file"
          accept="image/png"
          disabled={busy}
          className="field file:mr-3 file:rounded-full file:border-0 file:bg-surface file:px-3 file:py-1 file:text-xs file:text-foreground"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void checkFile(file);
          }}
        />
        <p className="mt-2 text-xs text-muted">
          Reads the metadata block without uploading the image anywhere permanent — the file is
          parsed and discarded.
        </p>
      </div>

      <form onSubmit={checkCode} className="card">
        <label className="label" htmlFor="verify-code">
          Or look up a content ID
        </label>
        <div className="flex gap-2">
          <input
            id="verify-code"
            className="field font-mono uppercase"
            placeholder="ABCD1234"
            value={code}
            maxLength={12}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
          />
          <button type="submit" className="btn-primary" disabled={busy}>
            Look up
          </button>
        </div>
      </form>

      {busy ? <p className="text-sm text-muted">Checking…</p> : null}

      {result ? <ResultCard result={result} /> : null}
    </div>
  );
}

function ResultCard({ result }: { result: VerifyResult }) {
  if (result.error) {
    return (
      <div className="card border-accent/30">
        <p className="text-sm text-accent">{result.error}</p>
      </div>
    );
  }

  if (!result.creation) {
    return (
      <div className="card">
        <p className="text-sm text-muted">{result.message ?? "Nothing found."}</p>
      </div>
    );
  }

  const { creation } = result;
  return (
    <div className="card space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <span className="pill font-mono">{creation.code}</span>
        {result.tagChecked ? (
          <span
            className={
              result.signatureValid
                ? "pill border-lime/40 text-lime"
                : "pill border-accent/40 text-accent"
            }
          >
            {result.signatureValid ? "Signature valid" : "Signature mismatch"}
          </span>
        ) : (
          <span className="pill">ID lookup only — no signature to check</span>
        )}
      </div>

      <dl className="grid gap-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="label">Title</dt>
          <dd>{creation.title}</dd>
        </div>
        <div>
          <dt className="label">Made by</dt>
          <dd>{creation.creator}</dd>
        </div>
        <div>
          <dt className="label">Created</dt>
          <dd>{new Date(creation.createdAt).toLocaleString()}</dd>
        </div>
        {creation.place ? (
          <div>
            <dt className="label">Tagged near</dt>
            <dd>{creation.place}</dd>
          </div>
        ) : null}
      </dl>
    </div>
  );
}
