import { NextResponse } from "next/server";
import { verifyBookAccessToken } from "@/lib/book-access-token";
import {
  bookDownloadName,
  readBookPdf,
} from "@/lib/book-file";
import { getPaidBookCheckoutSessionInfo } from "@/lib/stripe-checkout-session";

export const runtime = "nodejs";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("t")?.trim() ?? "";
  const verified = token ? verifyBookAccessToken(token) : { ok: false as const };
  if (!verified.ok) {
    return NextResponse.json({ error: "Link ungültig oder abgelaufen." }, { status: 404 });
  }

  const session = await getPaidBookCheckoutSessionInfo(verified.sessionId);
  if (!session.ok || !session.productId) {
    return NextResponse.json({ error: "Kauf nicht bestätigt." }, { status: 403 });
  }

  const file = await readBookPdf(session.productId);
  if (!file.ok) {
    return NextResponse.json({ error: file.message }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${bookDownloadName(session.productId)}"`,
      "Content-Length": String(file.buffer.byteLength),
      "Cache-Control": "private, no-store",
    },
  });
}
