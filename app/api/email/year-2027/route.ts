import { cleanFirstName } from "@/lib/first-name";
import { bad, sendFreeMail, str } from "@/lib/send-free-mail";
import { signFromSlug, year2027Href } from "@/lib/year-2027";
import { buildYear2027Email } from "@/lib/year-2027-email";

export const runtime = "nodejs";

/** Schickt das Wort für 2027 mit den wichtigsten Tagen zum Aufheben. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const sign = signFromSlug(str(body?.sign, 20));
  if (!sign) return bad("Bitte wähle dein Sternzeichen noch einmal.");
  return sendFreeMail({
    req,
    body,
    source: "wort_2027",
    page: year2027Href(sign),
    build: (ctx) => buildYear2027Email({ sign, firstName: cleanFirstName(body?.firstName), ...ctx }),
  });
}
