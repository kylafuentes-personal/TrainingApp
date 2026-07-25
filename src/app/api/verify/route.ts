import { getCreationByCode, tagFor } from "@/lib/creations";
import { getUserById } from "@/lib/auth";
import { formatGeo } from "@/lib/geo";
import { META_KEYS, readPngMetadata } from "@/lib/png";
import { baseUrl } from "@/lib/site";

const MAX_BYTES = 25 * 1024 * 1024;

/**
 * Reads the attribution block back out of an exported file and checks it
 * against our records. Two independent signals are reported:
 *
 *  - `metadataPresent`: the file still carries our tEXt chunks (lost whenever a
 *    platform re-encodes an upload, so its absence proves nothing).
 *  - `signatureValid`: the embedded tag matches the HMAC we would have minted,
 *    which is what actually distinguishes a genuine export from a file someone
 *    pasted our metadata into.
 */
export async function POST(request: Request) {
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");

  if (!(file instanceof File)) {
    return Response.json({ error: "Attach a PNG file." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return Response.json({ error: "That file is larger than 25 MB." }, { status: 413 });
  }

  let metadata: Record<string, string>;
  try {
    metadata = readPngMetadata(new Uint8Array(await file.arrayBuffer()));
  } catch {
    return Response.json(
      { error: "That isn't a PNG. Only PNG exports carry embedded metadata." },
      { status: 415 },
    );
  }

  const code = metadata[META_KEYS.contentId];
  if (!code) {
    return Response.json({
      metadataPresent: false,
      signatureValid: false,
      message:
        "No PrankWorks metadata in this file. Social platforms strip it on upload — try the content ID printed in the watermark instead.",
    });
  }

  return Response.json(lookup(code, metadata[META_KEYS.tag] ?? null, request.url));
}

/** Lookup by content ID alone, for codes typed in off a watermark. */
export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  if (!code) return Response.json({ error: "Provide a ?code=" }, { status: 400 });
  return Response.json(lookup(code.trim().toUpperCase(), null, request.url));
}

function lookup(code: string, tag: string | null, requestUrl: string) {
  const creation = getCreationByCode(code);
  if (!creation) {
    return {
      metadataPresent: true,
      found: false,
      signatureValid: false,
      message: `No creation found for content ID ${code}.`,
    };
  }

  const creator = getUserById(creation.user_id);
  return {
    metadataPresent: true,
    found: true,
    // A null tag means we were given only a code, so there is nothing to verify.
    signatureValid: tag !== null && tag === tagFor(creation),
    tagChecked: tag !== null,
    creation: {
      code: creation.code,
      title: creation.title,
      template: creation.template,
      createdAt: creation.created_at,
      creator: creator?.display_name ?? "Unknown",
      place: formatGeo(creation),
      url: `${baseUrl(requestUrl)}/c/${creation.code}`,
    },
  };
}
