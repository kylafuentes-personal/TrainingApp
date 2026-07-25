import type { ChatMessage } from "@/lib/templates";

/**
 * Canvas renderers for every template.
 *
 * The same function drives the on-screen preview and the exported file — the
 * only difference is the canvas size and the watermark code — so what a creator
 * sees is exactly what lands in their downloads folder.
 */

export type Watermark = {
  /** Public content ID, or "PREVIEW" before an export has been minted. */
  code: string;
  handle: string;
  domain: string;
  /** Studio plan can shrink the mark; it is never removed entirely. */
  minimal: boolean;
};

export type RenderInput = {
  template: string;
  values: Record<string, unknown>;
  image?: CanvasImageSource | null;
  watermark: Watermark;
};

function str(values: Record<string, unknown>, key: string, fallback = ""): string {
  const value = values[key];
  return typeof value === "string" ? value : fallback;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    if (paragraph.trim() === "") {
      lines.push("");
      continue;
    }
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = line ? `${line} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

export function renderToCanvas(canvas: HTMLCanvasElement, input: RenderInput): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  switch (input.template) {
    case "chat":
      drawChat(ctx, canvas, input);
      break;
    case "meme":
      drawMeme(ctx, canvas, input);
      break;
    case "award":
      drawAward(ctx, canvas, input);
      break;
    default:
      drawChat(ctx, canvas, input);
  }

  ctx.restore();
  drawWatermark(ctx, canvas, input.watermark);
}

/* ------------------------------------------------------------------ chat -- */

function drawChat(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  input: RenderInput,
): void {
  const W = canvas.width;
  const H = canvas.height;
  const s = W / 1080; // every measurement below is authored against a 1080 grid

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Header
  const headerHeight = 150 * s;
  ctx.fillStyle = "#f7f7f8";
  ctx.fillRect(0, 0, W, headerHeight);
  ctx.strokeStyle = "#dddde1";
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(0, headerHeight);
  ctx.lineTo(W, headerHeight);
  ctx.stroke();

  const contact = str(input.values, "contact", "Chat");

  // Avatar sits above the name, both centred in the header.
  ctx.beginPath();
  ctx.arc(W / 2, 52 * s, 24 * s, 0, Math.PI * 2);
  ctx.fillStyle = "#c9c9cf";
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = `600 ${24 * s}px system-ui, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText((contact[0] ?? "?").toUpperCase(), W / 2, 53 * s);

  ctx.fillStyle = "#0a0a0a";
  ctx.font = `600 ${34 * s}px system-ui, -apple-system, "Segoe UI", Helvetica, sans-serif`;
  ctx.fillText(contact, W / 2, 112 * s);

  const messages = Array.isArray(input.values.messages)
    ? (input.values.messages as ChatMessage[])
    : [];
  const padX = 40 * s;
  const bubblePadX = 32 * s;
  const bubblePadY = 24 * s;
  const gap = 22 * s;
  const maxBubbleWidth = W * 0.66;
  const fontSize = 36 * s;
  const lineHeight = fontSize * 1.32;

  // Measure everything first so the thread can be anchored to the bottom of the
  // canvas the way a real chat app looks, instead of stranding a short
  // conversation in a screenful of empty white.
  ctx.font = `${fontSize}px system-ui, -apple-system, "Segoe UI", Helvetica, sans-serif`;
  const bubbles = messages
    .filter((message) => typeof message?.text === "string" && message.text.trim())
    .map((message) => {
      const lines = wrap(ctx, message.text, maxBubbleWidth - bubblePadX * 2);
      const textWidth = Math.max(...lines.map((line) => ctx.measureText(line).width));
      return {
        lines,
        mine: message.from === "me",
        width: Math.min(maxBubbleWidth, textWidth + bubblePadX * 2),
        height: lines.length * lineHeight + bubblePadY * 2,
      };
    });

  const totalHeight = bubbles.reduce((sum, bubble) => sum + bubble.height + gap, 0) - gap;
  const top = headerHeight + 40 * s;
  const bottom = H - 130 * s; // leaves the watermark strip clear
  // Long threads start at the top and are clipped; short ones hug the bottom.
  let y = totalHeight > bottom - top ? top : bottom - totalHeight;

  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  for (const bubble of bubbles) {
    if (y + bubble.height > bottom + 1) break;
    const x = bubble.mine ? W - padX - bubble.width : padX;

    ctx.fillStyle = bubble.mine ? "#0b84fe" : "#e9e9eb";
    roundRect(ctx, x, y, bubble.width, bubble.height, 34 * s);
    ctx.fill();

    ctx.fillStyle = bubble.mine ? "#ffffff" : "#0a0a0a";
    bubble.lines.forEach((line, index) => {
      ctx.fillText(
        line,
        x + bubblePadX,
        y + bubblePadY + index * lineHeight + (lineHeight - fontSize) / 4,
      );
    });

    y += bubble.height + gap;
  }
}

/* ------------------------------------------------------------------ meme -- */

function drawMeme(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  input: RenderInput,
): void {
  const W = canvas.width;
  const H = canvas.height;
  const s = W / 1080;

  ctx.fillStyle = "#101014";
  ctx.fillRect(0, 0, W, H);

  if (input.image) {
    drawCover(ctx, input.image, W, H);
  } else {
    ctx.fillStyle = "#26262e";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#7a7a89";
    ctx.font = `${34 * s}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Add a background image", W / 2, H / 2);
  }

  const fontSize = 92 * s;
  ctx.font = `${fontSize}px Impact, "Anton", "Haettenschweiler", "Arial Black", sans-serif`;
  ctx.textAlign = "center";
  ctx.lineJoin = "round";
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = fontSize * 0.14;
  ctx.fillStyle = "#ffffff";

  const top = str(input.values, "top").toUpperCase();
  const bottom = str(input.values, "bottom").toUpperCase();
  const maxWidth = W - 80 * s;

  if (top) {
    const lines = wrap(ctx, top, maxWidth);
    ctx.textBaseline = "top";
    lines.forEach((line, index) => {
      const y = 36 * s + index * fontSize * 1.1;
      ctx.strokeText(line, W / 2, y);
      ctx.fillText(line, W / 2, y);
    });
  }

  if (bottom) {
    const lines = wrap(ctx, bottom, maxWidth);
    ctx.textBaseline = "bottom";
    // Sits above the watermark strip rather than under it.
    const baseY = H - 130 * s;
    lines.forEach((line, index) => {
      const y = baseY - (lines.length - 1 - index) * fontSize * 1.1;
      ctx.strokeText(line, W / 2, y);
      ctx.fillText(line, W / 2, y);
    });
  }
}

function drawCover(ctx: CanvasRenderingContext2D, image: CanvasImageSource, W: number, H: number): void {
  const size = imageSize(image);
  if (!size) return;
  const scale = Math.max(W / size.width, H / size.height);
  const drawWidth = size.width * scale;
  const drawHeight = size.height * scale;
  ctx.drawImage(image, (W - drawWidth) / 2, (H - drawHeight) / 2, drawWidth, drawHeight);
}

function imageSize(image: CanvasImageSource): { width: number; height: number } | null {
  if (typeof HTMLImageElement !== "undefined" && image instanceof HTMLImageElement) {
    return { width: image.naturalWidth, height: image.naturalHeight };
  }
  const candidate = image as { width?: number; height?: number };
  if (typeof candidate.width === "number" && typeof candidate.height === "number") {
    return { width: candidate.width, height: candidate.height };
  }
  return null;
}

/* ----------------------------------------------------------------- award -- */

function drawAward(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  input: RenderInput,
): void {
  const W = canvas.width;
  const H = canvas.height;
  const s = W / 1350;

  ctx.fillStyle = "#fbf7ec";
  ctx.fillRect(0, 0, W, H);

  // Double rule border
  ctx.strokeStyle = "#8a6a2f";
  ctx.lineWidth = 8 * s;
  ctx.strokeRect(40 * s, 40 * s, W - 80 * s, H - 80 * s);
  ctx.lineWidth = 2 * s;
  ctx.strokeRect(62 * s, 62 * s, W - 124 * s, H - 124 * s);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#8a6a2f";
  ctx.font = `${26 * s}px Georgia, "Times New Roman", serif`;
  ctx.fillText("C E R T I F I C A T E   O F", W / 2, 150 * s);

  ctx.fillStyle = "#1c1a15";
  ctx.font = `bold ${66 * s}px Georgia, "Times New Roman", serif`;
  ctx.fillText("QUESTIONABLE ACHIEVEMENT", W / 2, 215 * s);

  ctx.fillStyle = "#6b6558";
  ctx.font = `italic ${28 * s}px Georgia, serif`;
  ctx.fillText("is hereby presented to", W / 2, 310 * s);

  ctx.fillStyle = "#1c1a15";
  ctx.font = `bold ${92 * s}px Georgia, serif`;
  ctx.fillText(str(input.values, "recipient", "Someone"), W / 2, 400 * s);

  ctx.strokeStyle = "#c9b78d";
  ctx.lineWidth = 2 * s;
  ctx.beginPath();
  ctx.moveTo(W * 0.25, 465 * s);
  ctx.lineTo(W * 0.75, 465 * s);
  ctx.stroke();

  ctx.fillStyle = "#8a6a2f";
  ctx.font = `bold ${46 * s}px Georgia, serif`;
  const awardLines = wrap(ctx, str(input.values, "award", ""), W * 0.7);
  awardLines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, W / 2, 530 * s + index * 56 * s);
  });

  ctx.fillStyle = "#3c382e";
  ctx.font = `italic ${30 * s}px Georgia, serif`;
  const reasonLines = wrap(ctx, str(input.values, "reason", ""), W * 0.66);
  reasonLines.slice(0, 4).forEach((line, index) => {
    ctx.fillText(line, W / 2, 660 * s + index * 42 * s);
  });

  // Seal
  const sealX = W / 2;
  const sealY = H - 250 * s;
  ctx.beginPath();
  ctx.arc(sealX, sealY, 72 * s, 0, Math.PI * 2);
  ctx.fillStyle = "#b8993f";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(sealX, sealY, 60 * s, 0, Math.PI * 2);
  ctx.strokeStyle = "#fbf7ec";
  ctx.lineWidth = 3 * s;
  ctx.stroke();
  ctx.fillStyle = "#fffdf6";
  ctx.font = `bold ${22 * s}px Georgia, serif`;
  ctx.fillText("NOT", sealX, sealY - 16 * s);
  ctx.fillText("LEGALLY", sealX, sealY + 4 * s);
  ctx.fillText("BINDING", sealX, sealY + 26 * s);

  ctx.fillStyle = "#6b6558";
  ctx.font = `${26 * s}px Georgia, serif`;
  const org = str(input.values, "org", "");
  const orgLines = wrap(ctx, org, W * 0.6);
  orgLines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, W / 2, H - 145 * s + index * 32 * s);
  });
}

/* ------------------------------------------------------------- watermark -- */

/**
 * Every export carries the mark. It is the visible half of the attribution
 * system: when a post spreads without the file's metadata surviving, this
 * printed content ID is what still ties the post back to its creator.
 */
function drawWatermark(
  ctx: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  watermark: Watermark,
): void {
  const W = canvas.width;
  const H = canvas.height;
  const s = W / 1080;
  const scale = watermark.minimal ? 0.7 : 1;

  const label = "PRANK";
  const url = `${watermark.domain}/c/${watermark.code}`;
  const handleText = watermark.handle ? `@${watermark.handle}` : "";

  const height = 54 * s * scale;
  const fontSize = 24 * s * scale;
  const padX = 20 * s * scale;
  const gap = 14 * s * scale;

  ctx.save();
  ctx.font = `600 ${fontSize}px system-ui, -apple-system, "Segoe UI", Helvetica, sans-serif`;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";

  const labelWidth = ctx.measureText(label).width;
  const urlWidth = ctx.measureText(url).width;
  const handleWidth = handleText ? ctx.measureText(handleText).width + gap : 0;
  const pillWidth = padX * 2 + labelWidth + gap + urlWidth + handleWidth;

  const x = W - pillWidth - 24 * s;
  const y = H - height - 24 * s;

  ctx.globalAlpha = watermark.minimal ? 0.72 : 0.88;
  ctx.fillStyle = "#000000";
  roundRect(ctx, x, y, pillWidth, height, height / 2);
  ctx.fill();

  ctx.globalAlpha = 1;
  const midY = y + height / 2;

  ctx.fillStyle = "#ff4d4d";
  ctx.fillText(label, x + padX, midY);
  ctx.fillStyle = "#ffffff";
  ctx.fillText(url, x + padX + labelWidth + gap, midY);
  if (handleText) {
    ctx.fillStyle = "#a8a8b3";
    ctx.fillText(handleText, x + padX + labelWidth + gap + urlWidth + gap, midY);
  }

  ctx.restore();
}
