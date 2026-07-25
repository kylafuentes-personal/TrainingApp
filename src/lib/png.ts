/**
 * Minimal PNG chunk surgery, used to write attribution metadata into exported
 * files as standard `tEXt` chunks.
 *
 * This is deliberately dependency-free and isomorphic: the export happens in
 * the browser (the canvas is already there, so round-tripping megabytes of
 * image data to the server would be wasteful), while verification of an
 * uploaded file happens on the server.
 *
 * Note on durability: `tEXt` chunks survive a file copy, a re-download, and
 * most desktop editors, but social platforms re-encode uploads and will strip
 * them. That is exactly why the visible watermark carries the same content ID —
 * see `docs/ATTRIBUTION.md`.
 */

const PNG_SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function latin1(text: string): Uint8Array {
  // tEXt chunks are Latin-1 only. Anything outside that range is transliterated
  // to '?' so we never emit a chunk that decoders would consider malformed.
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    out[i] = code <= 0xff ? code : 0x3f;
  }
  return out;
}

function decodeLatin1(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
  return out;
}

function buildTextChunk(keyword: string, value: string): Uint8Array {
  const key = latin1(keyword.slice(0, 79));
  const text = latin1(value);
  const dataLength = key.length + 1 + text.length;

  const chunk = new Uint8Array(12 + dataLength);
  const view = new DataView(chunk.buffer);

  view.setUint32(0, dataLength);
  chunk.set(latin1("tEXt"), 4);
  chunk.set(key, 8);
  chunk[8 + key.length] = 0;
  chunk.set(text, 9 + key.length);
  view.setUint32(8 + dataLength, crc32(chunk.subarray(4, 8 + dataLength)));

  return chunk;
}

function isPng(bytes: Uint8Array): boolean {
  return PNG_SIGNATURE.every((byte, index) => bytes[index] === byte);
}

/** Returns a new PNG with the given key/value pairs inserted as tEXt chunks. */
export function embedPngMetadata(source: Uint8Array, entries: Record<string, string>): Uint8Array {
  if (!isPng(source)) throw new Error("Not a PNG file");

  const chunks = Object.entries(entries)
    .filter(([, value]) => value !== "" && value != null)
    .map(([key, value]) => buildTextChunk(key, value));
  if (chunks.length === 0) return source;

  // tEXt chunks are legal anywhere after IHDR; inserting immediately before
  // IEND keeps the original bytes untouched.
  const iendOffset = findChunkOffset(source, "IEND");
  if (iendOffset < 0) throw new Error("Malformed PNG: no IEND chunk");

  const addedLength = chunks.reduce((total, chunk) => total + chunk.length, 0);
  const out = new Uint8Array(source.length + addedLength);

  out.set(source.subarray(0, iendOffset), 0);
  let cursor = iendOffset;
  for (const chunk of chunks) {
    out.set(chunk, cursor);
    cursor += chunk.length;
  }
  out.set(source.subarray(iendOffset), cursor);

  return out;
}

function findChunkOffset(bytes: Uint8Array, type: string): number {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let offset = 8;
  while (offset + 8 <= bytes.length) {
    const length = view.getUint32(offset);
    const chunkType = decodeLatin1(bytes.subarray(offset + 4, offset + 8));
    if (chunkType === type) return offset;
    offset += 12 + length;
  }
  return -1;
}

/** Reads every tEXt chunk back out of a PNG. */
export function readPngMetadata(source: Uint8Array): Record<string, string> {
  if (!isPng(source)) throw new Error("Not a PNG file");

  const view = new DataView(source.buffer, source.byteOffset, source.byteLength);
  const found: Record<string, string> = {};
  let offset = 8;

  while (offset + 8 <= source.length) {
    const length = view.getUint32(offset);
    const type = decodeLatin1(source.subarray(offset + 4, offset + 8));
    if (type === "IEND") break;

    if (type === "tEXt") {
      const data = source.subarray(offset + 8, offset + 8 + length);
      const separator = data.indexOf(0);
      if (separator > 0) {
        found[decodeLatin1(data.subarray(0, separator))] = decodeLatin1(data.subarray(separator + 1));
      }
    }
    offset += 12 + length;
  }
  return found;
}

/** The metadata block written into every export. */
export const META_KEYS = {
  contentId: "PrankWorks:ContentID",
  url: "PrankWorks:URL",
  creator: "PrankWorks:Creator",
  created: "PrankWorks:Created",
  template: "PrankWorks:Template",
  tag: "PrankWorks:Tag",
  place: "PrankWorks:Place",
  geo: "PrankWorks:Geo",
  geoPrecision: "PrankWorks:GeoPrecisionKm",
  // Standard keys some viewers surface natively.
  software: "Software",
  copyright: "Copyright",
} as const;
