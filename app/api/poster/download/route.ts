import { NextResponse } from "next/server";
import { verifyBookAccessToken } from "@/lib/book-access-token";
import { getPaidPosterOrder, PosterPhotoGoneError, renderPosterForOrder } from "@/lib/poster/order";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const query = new URL(req.url).searchParams;
  const verified = verifyBookAccessToken(query.get("t") ?? "");
  if (!verified.ok) {
    return NextResponse.json({ error: "Link ungültig oder abgelaufen." }, { status: 404 });
  }
  const order = await getPaidPosterOrder(verified.sessionId);
  if (!order) return NextResponse.json({ error: "Kauf nicht bestätigt." }, { status: 403 });
  let pdf: Uint8Array;
  try {
    pdf = await renderPosterForOrder(order, query.get("druck") === "1");
  } catch (e) {
    if (!(e instanceof PosterPhotoGoneError)) throw e;
    return new NextResponse(
      "Euer Foto wurde wie angekündigt automatisch gelöscht. Dein fertiges Poster findest du im Anhang deiner Kauf-E-Mail.",
      { status: 410, headers: { "Content-Type": "text/plain; charset=utf-8" } },
    );
  }
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Himmelsposter.pdf"',
      "Cache-Control": "private, no-store",
    },
  });
}
