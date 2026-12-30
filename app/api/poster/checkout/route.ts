import { NextResponse } from "next/server";
import { readAstro, startPosterCheckout } from "@/lib/poster/checkout";
import {
  cleanPosterName,
  cleanPosterText,
  parsePosterTextMode,
  posterSaleOpen,
  PRODUCT_ID_POSTER,
} from "@/lib/poster/product";
import { parsePosterFrame, parsePosterVersion, posterPrintOpen } from "@/lib/poster/versions";
import { stripeMetadataAstroJson } from "@/lib/stripe/create-checkout-session";

export const runtime = "nodejs";

function bad(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function POST(req: Request) {
  if (!posterSaleOpen()) return bad("Das Poster gibt es bald.", 403);
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const version = parsePosterVersion(body?.version);
  if (version !== "datei" && !posterPrintOpen()) return bad("Gedruckte Poster gibt es bald.", 403);
  if (body?.consent !== true) return bad("Bitte setze zuerst das Häkchen.");
  const astro = readAstro(body.astro);
  if (!astro) return bad("Bitte prüf noch einmal die Geburtsdaten.");
  const textMode = parsePosterTextMode(body.textMode);
  const customText = cleanPosterText(body.customText);
  if (textMode === "eigen" && !customText) return bad("Bitte schreib noch deinen Text oder wähle einen anderen.");

  const url = await startPosterCheckout({
    productId: PRODUCT_ID_POSTER,
    kind: "einzel",
    version,
    frame: parsePosterFrame(body.frame),
    cancelPath: "/poster",
    metadata: {
      zd_astro: stripeMetadataAstroJson(astro),
      poster_name: cleanPosterName(body.name),
      poster_text_mode: textMode,
      poster_text: textMode === "eigen" ? customText : "",
    },
  });
  if (!url) return bad("Die Bezahlung konnte nicht gestartet werden. Bitte versuch es noch einmal.", 503);
  return NextResponse.json({ url });
}
