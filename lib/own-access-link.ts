import { getSiteUrl } from "@/lib/site";

/**
 * Freischalt-Token aus einem Zugangslink, aber nur, wenn er auf die eigene Seite zeigt.
 * So lassen sich über unsere Absenderadresse keine fremden Links verschicken.
 */
export function tokenFromOwnLink(link: string, requestUrl: string): string | null {
  try {
    const url = new URL(link);
    const host = url.host.replace(/^www\./, "");
    const own = [getSiteUrl(), requestUrl].map((u) => new URL(u).host.replace(/^www\./, ""));
    if (!own.includes(host)) return null;
    return url.searchParams.get("unlock")?.trim() || null;
  } catch {
    return null;
  }
}
