import {
  COUPLE_POSTER_NAME,
  POSTER_NAME,
  PRICE_COUPLE_POSTER,
  PRICE_POSTER,
} from "@/lib/poster/product";

/** Datei zum Selbstausdrucken, gedrucktes Poster oder Poster im Holzrahmen. */
export type PosterVersion = "datei" | "druck" | "rahmen";
export type PosterFrame = "schwarz" | "natur";
export type PosterKind = "einzel" | "paar";

export const FRAME_LABEL: Record<PosterFrame, string> = { schwarz: "Schwarz", natur: "Naturholz" };
export const DELIVERY_TIME = "in der Regel 4 bis 7 Werktage";
/** Vorerst nur Deutschland. */
export const SHIPPING_COUNTRIES = ["DE"] as const;

export const VERSION_FEATURES: Record<PosterVersion, string[]> = {
  datei: ["Sofort zum Herunterladen, dazu per E-Mail", "30 × 40 cm, passt in Standardrahmen", "Beliebig oft ausdrucken"],
  druck: ["30 × 40 cm auf festem, mattem Papier", "Passt in Standardrahmen", "Versand innerhalb Deutschlands inklusive"],
  rahmen: ["30 × 40 cm im echten Holzrahmen", "Mit bruchsicherem Kunststoffglas und Aufhängung", "Versand innerhalb Deutschlands inklusive"],
};

const PRICES: Record<PosterKind, Record<PosterVersion, number>> = {
  einzel: { datei: PRICE_POSTER, druck: 29.9, rahmen: 59.9 },
  paar: { datei: PRICE_COUPLE_POSTER, druck: 34.9, rahmen: 64.9 },
};

export function posterPrice(kind: PosterKind, version: PosterVersion): number {
  return PRICES[kind][version];
}

export function formatPosterPrice(kind: PosterKind, version: PosterVersion): string {
  return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(posterPrice(kind, version));
}

export function parsePosterVersion(raw: unknown): PosterVersion {
  return raw === "druck" || raw === "rahmen" ? raw : "datei";
}

export function parsePosterFrame(raw: unknown): PosterFrame {
  return raw === "natur" ? "natur" : "schwarz";
}

export function posterProductName(kind: PosterKind, version: PosterVersion, frame: PosterFrame): string {
  if (version === "datei") return kind === "paar" ? COUPLE_POSTER_NAME : POSTER_NAME;
  const base = kind === "paar" ? "Paarposter" : "Himmelsposter";
  return version === "druck" ? `${base}, gedruckt` : `${base} im Holzrahmen (${FRAME_LABEL[frame]})`;
}

/** Artikelnummern bei Gelato: 30 x 40 cm hoch, 200 g mattes Papier. */
export function gelatoProductUid(version: "druck" | "rahmen", frame: PosterFrame): string {
  if (version === "druck") return "flat_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver";
  const color = frame === "natur" ? "natural-wood" : "black";
  return `framed_poster_mounted_300x400-mm-12x16-inch_${color}_wood_w12xt22-mm_plexiglass_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver`;
}

/** Gedruckte Poster gibt es erst, wenn POSTER_PRINT_OPEN=1 und der Gelato-Schlüssel in Vercel stehen. */
export function posterPrintOpen(): boolean {
  return process.env.POSTER_PRINT_OPEN?.trim() === "1" && Boolean(process.env.GELATO_API_KEY?.trim());
}
