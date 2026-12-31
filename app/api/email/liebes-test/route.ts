import { LOVE_PATTERNS, LOVE_TEST_PATH, type LovePatternKey } from "@/lib/love-test";
import { buildLoveTestEmail } from "@/lib/love-test-email";
import { bad, sendFreeMail, str } from "@/lib/send-free-mail";
import { signFromSlug } from "@/lib/year-2027";

export const runtime = "nodejs";

/** Schickt das Ergebnis des Liebes-Tests mit dem Guide. Das Muster wird nicht gespeichert. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  const sign = signFromSlug(str(body?.sign, 20));
  const pattern = str(body?.pattern, 20);
  if (!sign || !Object.hasOwn(LOVE_PATTERNS, pattern)) {
    return bad("Bitte mach den Test noch einmal.");
  }
  return sendFreeMail({
    req,
    body,
    source: "liebes_test",
    page: LOVE_TEST_PATH,
    build: (ctx) => buildLoveTestEmail({ sign, pattern: pattern as LovePatternKey, ...ctx }),
  });
}
