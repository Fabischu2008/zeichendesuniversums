import { NextResponse } from "next/server";
import { verifyBookAccessToken } from "@/lib/book-access-token";
import { getPaidPosterOrder, renderPosterForOrder } from "@/lib/poster/order";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const verified = verifyBookAccessToken(new URL(req.url).searchParams.get("t") ?? "");
  if (!verified.ok) {
    return NextResponse.json({ error: "Link ungültig oder abgelaufen." }, { status: 404 });
  }
  const order = await getPaidPosterOrder(verified.sessionId);
  if (!order) return NextResponse.json({ error: "Kauf nicht bestätigt." }, { status: 403 });
  const pdf = await renderPosterForOrder(order);
  return new NextResponse(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Himmelsposter.pdf"',
      "Cache-Control": "private, no-store",
    },
  });
}
