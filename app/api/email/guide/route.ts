import { buildGuideEmail } from "@/lib/guide-emails";
import { sendFreeMail } from "@/lib/send-free-mail";

export const runtime = "nodejs";

/** Schickt den kostenlosen Guide. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  return sendFreeMail({
    req,
    body,
    source: "guide",
    page: "/freebie",
    build: buildGuideEmail,
  });
}
