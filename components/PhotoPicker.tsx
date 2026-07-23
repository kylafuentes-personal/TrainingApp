"use client";

import { useRef, useState } from "react";

const MAX_DIM = 512; // px — longest edge after resize

/** Reads a file, resizes it to a small JPEG data URL entirely in the browser. */
function resizeToDataUrl(file: File, maxDim: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      URL.revokeObjectURL(url);
      if (!ctx) return reject(new Error("Canvas unavailable"));
      ctx.drawImage(img, 0, 0, w, h);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode failed"));
    };
    img.src = url;
  });
}

export function PhotoPicker({
  value,
  onChange,
  emoji = "🐾",
}: {
  value: string | null;
  onChange: (v: string | null) => void;
  emoji?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      onChange(await resizeToDataUrl(file, MAX_DIM));
    } catch {
      setError("Sorry, we couldn't read that image. A JPG or PNG works best.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <span className="field-label">Photo</span>
      <div className="flex items-center gap-4">
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={value} alt="Pet preview" className="h-20 w-20 rounded-2xl object-cover ring-1 ring-slate-200" />
        ) : (
          <div className="grid h-20 w-20 place-items-center rounded-2xl bg-brand-100 text-4xl">{emoji}</div>
        )}
        <div className="flex flex-col gap-2">
          <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
          <button type="button" className="btn-secondary" onClick={() => inputRef.current?.click()} disabled={busy}>
            {busy ? "Adding…" : value ? "Change photo" : "Add a photo"}
          </button>
          {value && (
            <button type="button" className="btn-ghost text-xs" onClick={() => onChange(null)} disabled={busy}>
              Remove
            </button>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-sm text-rose-600">{error}</p>}
      <p className="mt-2 text-xs text-slate-400">A clear head-and-shoulders photo helps most if your pet is ever lost.</p>
    </div>
  );
}
