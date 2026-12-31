import { buildNewsletterEmail } from "@/lib/guide-emails";
import { sendFreeMail } from "@/lib/send-free-mail";

export const runtime = "nodejs";

/** Newsletter-Anmeldung: schickt den Link zum Bestätigen. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  return sendFreeMail({
    req,
    body,
    source: "newsletter_offen",
    page: "/",
    optInOnly: true,
    build: ({ assetBase, confirmUrl }) =>
      buildNewsletterEmail({ assetBase, confirmUrl: confirmUrl ?? assetBase }),
  });
}
