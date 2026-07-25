"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { coarsen, GEO_PRECISION_KM } from "@/lib/geo";
import { embedPngMetadata } from "@/lib/png";
import { renderToCanvas, type Watermark } from "@/lib/render";
import type { ChatMessage, TemplateDef } from "@/lib/templates";

type ExportResponse = {
  code: string;
  shareUrl: string;
  watermark: Watermark;
  metadata: Record<string, string>;
  usage: { used: number; limit: number | null; remaining: number | null };
};

type Props = {
  template: TemplateDef;
  handle: string;
  domain: string;
  minimalWatermark: boolean;
  initialUsage: { used: number; limit: number | null; remaining: number | null };
};

type Status =
  | { kind: "idle" }
  | { kind: "working" }
  | { kind: "done"; shareUrl: string; code: string }
  | { kind: "quota" }
  | { kind: "error"; message: string };

export function Editor({ template, handle, domain, minimalWatermark, initialUsage }: Props) {
  const [values, setValues] = useState<Record<string, unknown>>(template.defaults);
  const [usage, setUsage] = useState(initialUsage);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const [geoConsent, setGeoConsent] = useState(false);
  const [geo, setGeo] = useState<{ lat: number; lon: number } | null>(null);
  const [geoLabel, setGeoLabel] = useState("");
  const [geoError, setGeoError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [imageVersion, setImageVersion] = useState(0);

  const watermark: Watermark = {
    code: status.kind === "done" ? status.code : "PREVIEW",
    handle,
    domain,
    minimal: minimalWatermark,
  };

  const draw = useCallback(
    (canvas: HTMLCanvasElement, mark: Watermark) => {
      canvas.width = template.width;
      canvas.height = template.height;
      renderToCanvas(canvas, {
        template: template.id,
        values,
        image: imageRef.current,
        watermark: mark,
      });
    },
    [template, values],
  );

  // `imageVersion` is in the dependency list on purpose: the loaded image lives
  // in a ref (it is not render state), so bumping the counter is what tells the
  // preview to redraw once decoding finishes.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) draw(canvas, watermark);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draw, imageVersion, watermark.code, watermark.handle, watermark.minimal]);

  function setField(name: string, value: unknown) {
    setValues((previous) => ({ ...previous, [name]: value }));
    if (status.kind === "done" || status.kind === "error") setStatus({ kind: "idle" });
  }

  function handleImage(file: File | null) {
    if (!file) {
      imageRef.current = null;
      setImageVersion((version) => version + 1);
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      imageRef.current = image;
      setImageVersion((version) => version + 1);
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      setStatus({ kind: "error", message: "That image wouldn't load." });
    };
    image.src = url;
  }

  function requestLocation() {
    setGeoError(null);
    if (!navigator.geolocation) {
      setGeoError("This browser has no location support.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        // Coarsened here as well as on the server, so a precise fix never even
        // leaves the browser.
        setGeo(coarsen(position.coords.latitude, position.coords.longitude));
      },
      () => setGeoError("Couldn't get a location fix. You can still type a place name."),
      { enableHighAccuracy: false, timeout: 10_000 },
    );
  }

  async function handleExport() {
    setStatus({ kind: "working" });
    try {
      const response = await fetch("/api/exports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          template: template.id,
          title: exportTitle(template, values),
          geoConsent,
          geo: geoConsent && (geo || geoLabel) ? { ...geo, label: geoLabel } : null,
        }),
      });

      if (response.status === 402) {
        setStatus({ kind: "quota" });
        return;
      }
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setStatus({ kind: "error", message: body?.error ?? "Export failed." });
        return;
      }

      const data = (await response.json()) as ExportResponse;

      // Render a fresh full-size canvas carrying the real content ID, rather
      // than reusing the preview, so the download never depends on the preview's
      // current state.
      const canvas = document.createElement("canvas");
      draw(canvas, data.watermark);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) {
        setStatus({ kind: "error", message: "The browser couldn't encode the image." });
        return;
      }

      const stamped = embedPngMetadata(new Uint8Array(await blob.arrayBuffer()), data.metadata);
      downloadPng(stamped, `prank-${data.code}.png`);

      setUsage(data.usage);
      setStatus({ kind: "done", shareUrl: data.shareUrl, code: data.code });
    } catch (error) {
      setStatus({
        kind: "error",
        message: error instanceof Error ? error.message : "Something went wrong.",
      });
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
      <div className="space-y-5">
        <div className="card space-y-5">
          <div>
            <h2 className="font-bold">{template.name}</h2>
            <p className="mt-1 text-sm text-muted">{template.tagline}</p>
          </div>

          {template.fields.map((field) => (
            <div key={field.name}>
              <label className="label" htmlFor={field.name}>
                {field.label}
              </label>

              {field.kind === "text" ? (
                <input
                  id={field.name}
                  className="field"
                  maxLength={field.maxLength}
                  placeholder={field.placeholder}
                  value={String(values[field.name] ?? "")}
                  onChange={(event) => setField(field.name, event.target.value)}
                />
              ) : null}

              {field.kind === "textarea" ? (
                <textarea
                  id={field.name}
                  className="field min-h-24 resize-y"
                  maxLength={field.maxLength}
                  placeholder={field.placeholder}
                  value={String(values[field.name] ?? "")}
                  onChange={(event) => setField(field.name, event.target.value)}
                />
              ) : null}

              {field.kind === "image" ? (
                <>
                  <input
                    id={field.name}
                    type="file"
                    accept="image/*"
                    className="field file:mr-3 file:rounded-full file:border-0 file:bg-surface file:px-3 file:py-1 file:text-xs file:text-foreground"
                    onChange={(event) => handleImage(event.target.files?.[0] ?? null)}
                  />
                  {field.help ? <p className="mt-1 text-xs text-muted">{field.help}</p> : null}
                </>
              ) : null}

              {field.kind === "messages" ? (
                <MessagesField
                  messages={(values[field.name] as ChatMessage[]) ?? []}
                  onChange={(next) => setField(field.name, next)}
                />
              ) : null}
            </div>
          ))}
        </div>

        <GeoPanel
          consent={geoConsent}
          onConsentChange={setGeoConsent}
          geo={geo}
          label={geoLabel}
          onLabelChange={setGeoLabel}
          onRequestLocation={requestLocation}
          error={geoError}
        />
      </div>

      <div className="space-y-4">
        <div className="card overflow-hidden p-4">
          <canvas
            ref={canvasRef}
            className="mx-auto h-auto w-full max-w-lg rounded-lg"
            aria-label={`${template.name} preview`}
          />
        </div>

        <div className="card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">Export as PNG</p>
              <p className="text-xs text-muted">
                {usage.limit === null
                  ? "Unlimited exports on your plan."
                  : `${usage.remaining ?? 0} of ${usage.limit} exports left this month.`}
              </p>
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={handleExport}
              disabled={status.kind === "working"}
            >
              {status.kind === "working" ? "Stamping…" : "Export & download"}
            </button>
          </div>

          {status.kind === "done" ? (
            <div className="rounded-xl border border-lime/30 bg-lime/5 p-4 text-sm">
              <p className="font-semibold text-lime">Downloaded. Go post it.</p>
              <p className="mt-1 text-muted">
                Content ID <span className="font-mono text-foreground">{status.code}</span> — views
                on{" "}
                <Link href={`/c/${status.code}`} className="text-foreground underline">
                  {status.shareUrl.replace(/^https?:\/\//, "")}
                </Link>{" "}
                show up in your dashboard.
              </p>
            </div>
          ) : null}

          {status.kind === "quota" ? (
            <div className="rounded-xl border border-accent/30 bg-accent-soft p-4 text-sm">
              <p className="font-semibold text-accent">That&apos;s your last free export.</p>
              <p className="mt-1 text-muted">
                Your quota resets on the 1st. Or{" "}
                <Link href="/pricing" className="text-foreground underline">
                  pick a plan
                </Link>{" "}
                and keep going now.
              </p>
            </div>
          ) : null}

          {status.kind === "error" ? (
            <p role="alert" className="text-sm text-accent">
              {status.message}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

function exportTitle(template: TemplateDef, values: Record<string, unknown>): string {
  const candidates = ["award", "top", "contact"];
  for (const key of candidates) {
    const value = values[key];
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return template.name;
}

function downloadPng(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes.slice().buffer], { type: "image/png" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

function MessagesField({
  messages,
  onChange,
}: {
  messages: ChatMessage[];
  onChange: (next: ChatMessage[]) => void;
}) {
  function update(index: number, patch: Partial<ChatMessage>) {
    onChange(messages.map((message, i) => (i === index ? { ...message, ...patch } : message)));
  }

  return (
    <div className="space-y-2">
      {messages.map((message, index) => (
        <div key={index} className="flex items-start gap-2">
          <button
            type="button"
            onClick={() => update(index, { from: message.from === "me" ? "them" : "me" })}
            className="mt-0.5 w-16 shrink-0 rounded-lg border border-border bg-surface-2 px-2 py-2 text-xs font-semibold text-muted hover:text-foreground"
            title="Swap side"
          >
            {message.from === "me" ? "You" : "Them"}
          </button>
          <textarea
            value={message.text}
            onChange={(event) => update(index, { text: event.target.value })}
            className="field min-h-10 resize-y py-2"
            // Grows with the message so longer lines aren't clipped, and stays
            // hand-resizable past that.
            rows={Math.min(4, Math.ceil((message.text.length || 1) / 28))}
            maxLength={280}
          />
          <button
            type="button"
            onClick={() => onChange(messages.filter((_, i) => i !== index))}
            className="mt-0.5 rounded-lg border border-border bg-surface-2 px-2.5 py-2 text-xs text-muted hover:text-accent"
            aria-label={`Delete message ${index + 1}`}
          >
            ✕
          </button>
        </div>
      ))}

      <button
        type="button"
        className="btn-ghost w-full"
        onClick={() =>
          onChange([...messages, { from: messages.at(-1)?.from === "me" ? "them" : "me", text: "" }])
        }
      >
        + Add message
      </button>
    </div>
  );
}

function GeoPanel({
  consent,
  onConsentChange,
  geo,
  label,
  onLabelChange,
  onRequestLocation,
  error,
}: {
  consent: boolean;
  onConsentChange: (value: boolean) => void;
  geo: { lat: number; lon: number } | null;
  label: string;
  onLabelChange: (value: string) => void;
  onRequestLocation: () => void;
  error: string | null;
}) {
  return (
    <div className="card space-y-3">
      <label className="flex cursor-pointer items-start gap-3">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => onConsentChange(event.target.checked)}
          className="mt-1 size-4 accent-[var(--accent)]"
        />
        <span>
          <span className="text-sm font-semibold">Tag this export with a place</span>
          <span className="mt-1 block text-xs text-muted">
            Off by default. Location is rounded to roughly {GEO_PRECISION_KM} km before it is
            stored — never your exact position — and is written into the file you download.
          </span>
        </span>
      </label>

      {consent ? (
        <div className="space-y-3 border-t border-border pt-3">
          <div>
            <label className="label" htmlFor="geoLabel">
              Place name
            </label>
            <input
              id="geoLabel"
              className="field"
              placeholder="Brooklyn, NY"
              maxLength={80}
              value={label}
              onChange={(event) => onLabelChange(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-ghost" onClick={onRequestLocation}>
              Use my location
            </button>
            {geo ? (
              <span className="pill font-mono">
                {geo.lat.toFixed(1)}, {geo.lon.toFixed(1)}
              </span>
            ) : null}
          </div>

          {error ? <p className="text-xs text-accent">{error}</p> : null}

          <p className="text-xs text-muted">
            Heads up: anything tagged here travels with the file. Skip it if you don&apos;t want
            people knowing roughly where you were.
          </p>
        </div>
      ) : null}
    </div>
  );
}
