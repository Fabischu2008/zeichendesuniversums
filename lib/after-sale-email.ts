import { Resend } from "resend";
import Stripe from "stripe";
import { SITE_NAME } from "@/lib/brand";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { isValidProfileEmail } from "@/lib/email-profile-access";
import { button, esc, GOLD, LILAC, SANS, SERIF } from "@/lib/horoscope-email";
import { LEGAL_PROVIDER } from "@/lib/legal";
import { mailBox, mailPara, mailShell } from "@/lib/mail-layout";
import { createNewsletterToken } from "@/lib/newsletter-token";
import { signBookById } from "@/lib/sign-books";
import { getSiteUrl } from "@/lib/site";

const DAYS_AFTER_SALE = 3;

/** Merkt am Kauf, dass der Hinweis auf diese Mail an der Kasse stand. */
export const AFTER_SALE_FLAG = "after_sale_notice";

/** Steht bei Stripe neben dem Bezahlknopf, also dort, wo die Adresse eingegeben wird. */
export const AFTER_SALE_NOTICE =
  "Ein paar Tage nach dem Kauf bekommst du von mir einmalig eine E-Mail mit einem Lesetipp und der Einladung zum Newsletter. " +
  `Du kannst dem jederzeit kostenlos widersprechen, eine kurze Nachricht an ${LEGAL_PROVIDER.email} genügt.`;

export function buildAfterSaleEmail(params: { assetBase: string; confirmUrl: string; sign: string }) {
  const { assetBase, confirmUrl, sign } = params;
  const site = assetBase.replace(/^https?:\/\//, "");
  const subject = `Wie geht es dir mit deinem ${sign}-Buch?`;
  const title = "Schön, dass du dabei bist";
  const lead = `Vor ein paar Tagen hast du dir dein ${sign}-Buch für 2027 geholt. Danke für dein Vertrauen. 💜`;
  const tipTitle = "Ein kleiner Lesetipp";
  const tip =
    "Lies nicht alles auf einmal. Such dir eine Seite aus, die dich berührt, und bleib einen Tag lang bei ihr. Frag dich am Abend: Wo habe ich mich heute darin wiedererkannt?";
  const askTitle = "Deine ehrliche Meinung";
  const ask =
    "Wie gefällt dir dein Buch? Antworte einfach auf diese E-Mail. Auch wenn dir etwas fehlt, freue ich mich über deine Nachricht.";
  const inviteTitle = "Magst du in Verbindung bleiben?";
  const invite =
    "Dann schreibe ich dir, wenn es etwas Neues zu deinem Sternzeichen gibt. Kostenlos und jederzeit abbestellbar.";
  const cta = "Ja, ich möchte dabei sein";
  const note =
    "Diese E-Mail kommt nur einmal, weil du ein Buch gekauft hast. Ohne deine Anmeldung bekommst du keine weitere. Du möchtest gar keine Werbung von mir? Antworte kurz mit „Stopp“, das kostet dich nichts.";

  const text = [
    title, lead, "", `${tipTitle}: ${tip}`, "", `${askTitle}: ${ask}`, "", inviteTitle, invite, `${cta}:`, confirmUrl, "", note, "",
    `${SITE_NAME} · ${site}`,
  ].join("\n");

  const rows = `
  <tr><td align="center" style="padding:4px 28px 26px 28px;">
    <p style="margin:0;font-family:${SERIF};font-size:18px;color:${GOLD};">${esc(SITE_NAME)}</p>
    <h1 style="margin:20px 0 0 0;font-family:${SERIF};font-size:34px;line-height:1.2;color:#ffffff;">${esc(title)}</h1>
    <p style="margin:14px 0 0 0;font-family:${SANS};font-size:17px;line-height:1.6;color:${LILAC};">${esc(lead)}</p>
  </td></tr>
  ${mailBox(tipTitle, mailPara(tip))}
  ${mailBox(askTitle, mailPara(ask))}
  <tr><td align="center" style="padding:20px 28px 0 28px;">
    <p style="margin:0;font-family:${SERIF};font-size:24px;color:#ffffff;">${esc(inviteTitle)}</p>
    <p style="margin:10px 0 20px 0;font-family:${SANS};font-size:16px;line-height:1.6;color:${LILAC};">${esc(invite)}</p>
    ${button(confirmUrl, cta)}
  </td></tr>`;
  const html = mailShell({ subject, preview: lead, assetBase, rows, note });
  return { subject, text, html };
}

/**
 * Plant die eine Mail nach dem Kauf. Nur für Sternzeichen-Bücher und nur, wenn
 * der Hinweis samt Widerspruchsrecht an der Kasse stand (§ 7 Abs. 3 UWG).
 * Wirft nie, die Auslieferung ist zu dem Zeitpunkt schon erledigt.
 */
export async function scheduleAfterSaleMail(sessionId: string): Promise<void> {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  const apiKey = getResendApiKeyForProfileMail();
  if (!stripeKey || !apiKey) return;
  try {
    const session = await new Stripe(stripeKey).checkout.sessions.retrieve(sessionId);
    const book = signBookById(session.metadata?.productId);
    const email = session.customer_details?.email?.trim().toLowerCase() ?? "";
    if (!book || session.metadata?.[AFTER_SALE_FLAG] !== "yes" || !isValidProfileEmail(email)) return;

    const assetBase = getSiteUrl();
    const result = await new Resend(apiKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [email],
      replyTo: LEGAL_PROVIDER.email,
      scheduledAt: new Date(Date.now() + DAYS_AFTER_SALE * 86400_000).toISOString(),
      ...buildAfterSaleEmail({
        assetBase,
        confirmUrl: `${assetBase}/api/email/confirm?token=${encodeURIComponent(createNewsletterToken(email))}`,
        sign: book.sign,
      }),
    });
    if (result.error) console.error("[after-sale] Resend:", result.error.message);
  } catch (e) {
    console.error("[after-sale]", sessionId, e);
  }
}
