import { NextResponse } from "next/server";
import { deleteOldPosterPhotos } from "@/lib/poster/photo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Läuft einmal täglich über vercel.json. Löscht nur Fotos, deren Frist abgelaufen
 * ist; ein Aufruf von außen kann deshalb nichts anrichten.
 */
export async function GET() {
  try {
    return NextResponse.json({ deleted: await deleteOldPosterPhotos() });
  } catch (e) {
    console.error("[poster/aufraeumen]", e);
    return NextResponse.json({ error: "Aufräumen fehlgeschlagen." }, { status: 500 });
  }
}
