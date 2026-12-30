import { NextResponse } from "next/server";
import { readAstro, startPosterCheckout } from "@/lib/poster/checkout";
import { decodePosterPhoto, photoStorageReady, savePosterPhoto } from "@/lib/poster/photo";
import {
  cleanPosterName,
  cleanPosterText,
  parsePosterTextMode,
  posterSaleOpen,
  PRODUCT_ID_COUPLE_POSTER,
} from "@/lib/poster/product";
import { parsePosterFrame, parsePosterVersion, posterPrintOpen } from "@/lib/poster/versions";
import { stripeMetadataAstroJson } from "@/lib/stripe/create-checkout-session";

export const runtime = "nodejs";

function bad(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

/** Einfache Bremse je Serverinstanz, damit niemand den Speicher mit Bildern füllt. */
const uploads = new Map<string, number[]>();
function tooManyUploads(ip: string): boolean {
  const now = Date.now();
  if (uploads.size > 5000) uploads.clear();
  const recent = (uploads.get(ip) ?? []).filter((t) => now - t < 3_600_000);
  uploads.set(ip, [...recent, now]);
  return recent.length >= 15;
}

export async function POST(req: Request) {
  if (!posterSaleOpen()) return bad("Das Paarposter gibt es bald.", 403);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const version = parsePosterVersion(body?.version);
  if (version !== "datei" && !posterPrintOpen()) return bad("Gedruckte Poster gibt es bald.", 403);
  if (body?.consent !== true) return bad("Bitte setze zuerst das Häkchen.");
  const a = readAstro(body.a);
  const b = readAstro(body.b);
  if (!a || !b) return bad("Bitte prüf noch einmal die Geburtsdaten.");
  const nameA = cleanPosterName(body.nameA);
  const nameB = cleanPosterName(body.nameB);
  if (!nameA || !nameB) return bad("Bitte gib beide Namen ein.");
  const textMode = parsePosterTextMode(body.textMode);
  const customText = cleanPosterText(body.customText);
  if (textMode === "eigen" && !customText) return bad("Bitte schreib noch euren Text oder wähle einen anderen.");
  const since = typeof body.since === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.since) ? body.since : "";

  let photo = "";
  if (body.photo) {
    if (!photoStorageReady()) return bad("Fotos können gerade nicht hochgeladen werden.", 503);
    if (body.photoConsent !== true) return bad("Bitte bestätige, dass du das Foto verwenden darfst.");
    if (tooManyUploads(req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unbekannt")) {
      return bad("Das waren gerade viele Versuche. Bitte warte eine Stunde.", 429);
    }
    const bytes = await decodePosterPhoto(body.photo);
    if (!bytes) return bad("Dieses Foto lässt sich nicht verwenden. Bitte wähle ein anderes.");
    try {
      photo = await savePosterPhoto(bytes);
    } catch (e) {
      console.error("[poster/paar] Foto", e);
      return bad("Das Foto konnte nicht gespeichert werden. Bitte versuch es noch einmal.", 503);
    }
  }

  const url = await startPosterCheckout({
    productId: PRODUCT_ID_COUPLE_POSTER,
    kind: "paar",
    version,
    frame: parsePosterFrame(body.frame),
    cancelPath: "/poster/paar",
    metadata: {
      zd_astro_a: stripeMetadataAstroJson(a),
      zd_astro_b: stripeMetadataAstroJson(b),
      poster_name_a: nameA,
      poster_name_b: nameB,
      poster_since: since,
      poster_text_mode: textMode,
      poster_text: textMode === "eigen" ? customText : "",
      poster_photo: photo,
      photo_consent_at: photo ? new Date().toISOString() : "",
    },
  });
  if (!url) return bad("Die Bezahlung konnte nicht gestartet werden. Bitte versuch es noch einmal.", 503);
  return NextResponse.json({ url });
}
