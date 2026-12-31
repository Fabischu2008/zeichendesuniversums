import { NextResponse } from "next/server";
import { createThrottle } from "@/lib/throttle";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const tooMany = createThrottle();
const FRAME = (color: string) =>
  `framed_poster_mounted_300x400-mm-12x16-inch_${color}_wood_w12xt22-mm_plexiglass_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver`;
const PRODUCTS = {
  druck: "flat_300x400-mm-12x16-inch_200-gsm-80lb-uncoated_4-0_ver",
  rahmen_schwarz: FRAME("black"),
  rahmen_natur: FRAME("natural-wood"),
};

/**
 * Prüft, ob die Druckerei erreichbar ist und unsere Artikel kennt. Liest nur,
 * bestellt nichts und gibt weder Schlüssel noch Preise noch Fehlertexte zurück.
 */
export async function GET() {
  if (tooMany("alle", 20)) return NextResponse.json({ status: "zu viele Anfragen" }, { status: 429 });
  const apiKey = process.env.GELATO_API_KEY?.trim();
  if (!apiKey) return NextResponse.json({ status: "schluessel fehlt" });

  const base = process.env.GELATO_PRODUCT_URL?.trim() || "https://product.gelatoapis.com";
  try {
    const entries = await Promise.all(
      Object.entries(PRODUCTS).map(async ([name, uid]) => {
        const res = await fetch(`${base}/v3/products/${uid}`, {
          headers: { "X-API-KEY": apiKey },
          cache: "no-store",
          signal: AbortSignal.timeout(8000),
        });
        return [name, res.status] as const;
      }),
    );
    const codes = entries.map(([, code]) => code);
    const status = codes.some((c) => c === 401 || c === 403)
      ? "schluessel abgelehnt"
      : codes.every((c) => c === 200)
        ? "alles bereit"
        : "schluessel ok, artikel pruefen";
    return NextResponse.json({ status, artikel: Object.fromEntries(entries) });
  } catch {
    return NextResponse.json({ status: "druckerei nicht erreichbar" });
  }
}
