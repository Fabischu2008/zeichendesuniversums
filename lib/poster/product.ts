export const PRODUCT_ID_POSTER = "p_poster_download";
export const POSTER_NAME = "Himmelsposter als Datei zum Selbstausdrucken";
export const PRICE_POSTER = 5.55;
export const PRODUCT_ID_COUPLE_POSTER = "p_poster_paar";
export const COUPLE_POSTER_NAME = "Paarposter als Datei zum Selbstausdrucken";
export const PRICE_COUPLE_POSTER = 7.77;
/** Nach so vielen Tagen wird ein hochgeladenes Foto gelöscht. */
export const PHOTO_KEEP_DAYS = 30;
export const POSTER_NAME_MAX = 30;

/** Text unter dem Himmel: unser Vorschlag, eigener Text oder keiner. */
export type PosterTextMode = "vorschlag" | "eigen" | "ohne";
export const POSTER_TEXT_MAX = 180;

export function parsePosterTextMode(raw: unknown): PosterTextMode {
  return raw === "vorschlag" || raw === "eigen" ? raw : "ohne";
}

/** Eigener Text, beschränkt auf Zeichen der Posterschrift. */
export function cleanPosterText(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .normalize("NFC")
    .replace(/\s+/g, " ")
    .replace(/[^A-Za-z0-9\u00C0-\u017F .,;:!?&()+/'"„“”‚‘’–…·-]/g, "")
    .replace(/ +/g, " ")
    .trim()
    .slice(0, POSTER_TEXT_MAX)
    .trim();
}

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
