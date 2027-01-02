import { Resend } from "resend";
import { SITE_NAME } from "@/lib/brand";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { button, esc, GOLD, LILAC, SANS, SERIF } from "@/lib/horoscope-email";
import { LEGAL_PROVIDER } from "@/lib/legal";
import { mailBox, mailPara, mailShell } from "@/lib/mail-layout";
import { createUnsubscribeToken } from "@/lib/newsletter-token";
import { PRICE_SIGN_BOOK, SIGN_BOOK_PAGES } from "@/lib/sign-books";
import { getSiteUrl } from "@/lib/site";

const HOURS_AFTER_CONFIRM = 24;

const price = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(PRICE_SIGN_BOOK);

/** Erste Mail an alle, die den Newsletter bestätigt haben: eine Übung und der Weg zum Buch. */
export function buildWelcomeEmail(params: { assetBase: string; unsubscribeUrl: string }) {
  const { assetBase, unsubscribeUrl } = params;
  const site = assetBase.replace(/^https?:\/\//, "");
  const bookUrl = `${assetBase}/buch`;
  const subject = "Ein Satz, der viel über dich verrät";
  const title = "Schön, dass du dabei bist";
  const lead = "Du hast dich vor Kurzem für Neuigkeiten zu deinem Sternzeichen angemeldet. Heute habe ich eine kleine Übung für dich.";
  const taskTitle = "Deine Übung für einen Tag";
  const task =
    "Achte einen Tag lang darauf, welchen Satz du immer wieder sagst, obwohl er nicht stimmt. Zum Beispiel „Alles gut“ oder „Ich schaff das schon“.";
  const insight = "Oft steckt genau dahinter dein Muster. Und was du erkennst, kannst du durchbrechen.";
  const bookTitle = "Wenn du tiefer gehen willst";
  const book = `Für dein Sternzeichen gibt es ein eigenes Buch. Darin liest du, woher dein Muster kommt, bekommst drei Schritte heraus und siehst dein Jahr 2027, Monat für Monat. ${SIGN_BOOK_PAGES} Seiten als PDF, ${price}.`;
  const cta = "Mein Buch finden";
  const ask = "Welcher Satz ist es bei dir? Antworte mir einfach, ich lese jede Mail.";
  const bye = "Alles Liebe, Dominik";
  const note = "Du bekommst diese E-Mail, weil du dich angemeldet und es per Klick bestätigt hast.";

  const text = [
    title, "", lead, "", `${taskTitle}: ${task}`, "", insight, "", `${bookTitle}: ${book}`, `${cta}: ${bookUrl}`, "", ask, "", bye, "",
    note, `Abmelden: ${unsubscribeUrl}`, `Impressum: ${assetBase}/impressum`, `${SITE_NAME} · ${site}`,
  ].join("\n");

  const line = (t: string) =>
    `<p style="margin:0 0 14px 0;font-family:${SANS};font-size:17px;line-height:1.6;color:#ffffff;">${esc(t)}</p>`;
  const rows = `
  <tr><td align="center" style="padding:4px 28px 26px 28px;">
    <p style="margin:0;font-family:${SERIF};font-size:18px;color:${GOLD};">${esc(SITE_NAME)}</p>
    <h1 style="margin:20px 0 0 0;font-family:${SERIF};font-size:34px;line-height:1.2;color:#ffffff;">${esc(title)}</h1>
    <p style="margin:14px 0 0 0;font-family:${SANS};font-size:17px;line-height:1.6;color:${LILAC};">${esc(lead)}</p>
  </td></tr>
  ${mailBox(taskTitle, mailPara(task))}
  <tr><td style="padding:10px 28px 10px 28px;">${line(insight)}</td></tr>
  ${mailBox(bookTitle, mailPara(book))}
  <tr><td align="center" style="padding:8px 28px 26px 28px;">${button(bookUrl, cta)}</td></tr>
  <tr><td style="padding:0 28px 0 28px;">${line(ask)}${line(bye)}</td></tr>
  <tr><td align="center" style="padding:18px 28px 0 28px;">
    <a href="${esc(unsubscribeUrl)}" style="font-family:${SANS};font-size:14px;color:${LILAC};">Von diesen E-Mails abmelden</a>
  </td></tr>`;
  return { subject, text, html: mailShell({ subject, preview: task, assetBase, rows, note }) };
}

/**
 * Plant die erste Mail einen Tag nach der Bestätigung. Wirft nie.
 * Der Schlüssel verhindert, dass ein zweiter Klick auf den Link eine zweite Mail auslöst.
 */
export async function scheduleWelcomeMail(email: string): Promise<void> {
  const apiKey = getResendApiKeyForProfileMail();
  if (!apiKey) return;
  try {
    const assetBase = getSiteUrl();
    const query = `token=${encodeURIComponent(createUnsubscribeToken(email))}`;
    const result = await new Resend(apiKey).emails.send(
      {
        from: getResendFromForProfileMail(),
        to: [email],
        replyTo: LEGAL_PROVIDER.email,
        scheduledAt: new Date(Date.now() + HOURS_AFTER_CONFIRM * 3600_000).toISOString(),
        headers: {
          "List-Unsubscribe": `<${assetBase}/api/email/abmelden?${query}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        },
        ...buildWelcomeEmail({ assetBase, unsubscribeUrl: `${assetBase}/newsletter/abmelden?${query}` }),
      },
      { idempotencyKey: `welcome/${email}` },
    );
    if (result.error) console.error("[welcome-mail] Resend:", result.error.message);
  } catch (e) {
    console.error("[welcome-mail]", e);
  }
}
