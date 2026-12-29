export const PRODUCT_ID_POSTER = "p_poster_download";
export const POSTER_NAME = "Himmelsposter als Datei zum Selbstausdrucken";
export const PRICE_POSTER = 14.9;
export const POSTER_NAME_MAX = 24;

/** Verkauf ist offen. Mit POSTER_SALE_OPEN=0 in Vercel lässt er sich pausieren. */
export function posterSaleOpen(): boolean {
  return process.env.POSTER_SALE_OPEN?.trim() !== "0";
}

/** Nur Zeichen, die die Posterschrift kennt; keine Steuerzeichen, einfache Leerzeichen. */
export function cleanPosterName(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return [...raw.normalize("NFC")]
    .map((c) => (/\s/.test(c) ? " " : c))
    .filter((c) => /[A-Za-z0-9\u00C0-\u017F .,&'’–-]/.test(c))
    .join("")
    .replace(/ +/g, " ")
    .trim()
    .slice(0, POSTER_NAME_MAX);
}
