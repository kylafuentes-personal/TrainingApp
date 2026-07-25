/** Display domain burned into watermarks — short, because it has to be readable in a screenshot. */
export const WATERMARK_DOMAIN = process.env.NEXT_PUBLIC_WATERMARK_DOMAIN ?? "prankworks.app";

export const SITE_NAME = "PrankWorks";

/** Absolute base URL, used for share links. Falls back to the request host. */
export function baseUrl(requestUrl?: string): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured) return configured.replace(/\/$/, "");
  if (requestUrl) return new URL(requestUrl).origin;
  return "http://localhost:3000";
}
