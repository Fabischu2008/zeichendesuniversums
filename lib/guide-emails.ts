import { SITE_NAME } from "@/lib/brand";
import { button, esc, GOLD, LILAC, SANS, SERIF } from "@/lib/horoscope-email";
import { LOVE_TEST_PATH } from "@/lib/love-test";
import { confirmLines, mailBox, mailPara, mailShell } from "@/lib/mail-layout";

const GUIDE_PDF = "/downloads/Freebie.pdf";
const GUIDE_NOTE = "Astrologie ist ein Spiegel zur Selbstreflexion, keine gesicherte Vorhersage.";

function mailHead(title: string, lead: string) {
  return `
  <tr><td align="center" style="padding:4px 28px 26px 28px;">
    <p style="margin:0;font-family:${SERIF};font-size:18px;color:${GOLD};">${esc(SITE_NAME)}</p>
    <h1 style="margin:20px 0 0 0;font-family:${SERIF};font-size:34px;line-height:1.2;color:#ffffff;">${esc(title)}</h1>
    <p style="margin:14px 0 0 0;font-family:${SANS};font-size:17px;line-height:1.6;color:${LILAC};">${esc(lead)}</p>
  </td></tr>`;
}

/** Der kostenlose Guide als Link, mit einer ersten Frage zum Mitnehmen. */
export function buildGuideEmail(params: { assetBase: string; confirmUrl?: string | null }) {
  const { assetBase, confirmUrl } = params;
  const site = assetBase.replace(/^https?:\/\//, "");
  const pdfUrl = `${assetBase}${GUIDE_PDF}`;
  const testUrl = `${assetBase}${LOVE_TEST_PATH}`;
  const subject = "Dein Guide ist da ✨";
  const title = "Schön, dass du da bist";
  const lead = "Hier ist dein Guide. Er zeigt dir, wie du Muster in deinem Leben erkennst.";
  const question = "Welches Thema kommt in deinem Leben immer wieder?";
  const hint = "Schreib das Erste auf, was dir einfällt. Im Guide warten noch vier weitere Fragen.";

  const text = [
    title,
    lead,
    "",
    "Guide herunterladen:",
    pdfUrl,
    "",
    `Eine Frage für heute: ${question}`,
    hint,
    "",
    "Welches Muster hast du in der Liebe? Der kostenlose Liebes-Test:",
    testUrl,
    ...confirmLines(confirmUrl),
    "",
    GUIDE_NOTE,
    "",
    `${SITE_NAME} · ${site}`,
  ].join("\n");

  const rows = `${mailHead(title, lead)}
  <tr><td align="center" style="padding:0 28px 30px 28px;">${button(pdfUrl, "Guide herunterladen")}</td></tr>
  ${mailBox("Eine Frage für heute", `<p style="margin:0 0 10px 0;font-family:${SERIF};font-size:20px;line-height:1.5;color:#ffffff;">${esc(question)}</p>${mailPara(hint)}`)}
  <tr><td align="center" style="padding:14px 28px 0 28px;">
    <p style="margin:0;font-family:${SANS};font-size:16px;line-height:1.6;color:${LILAC};">Welches Muster hast du in der Liebe? <a href="${esc(testUrl)}" style="color:${GOLD};font-weight:700;">Zum kostenlosen Liebes-Test</a></p>
  </td></tr>`;

  const html = mailShell({ subject, preview: lead, assetBase, rows, note: GUIDE_NOTE, confirmUrl });
  return { subject, text, html };
}

/** Erster Schritt der Newsletter-Anmeldung: Adresse bestätigen. */
export function buildNewsletterEmail(params: { assetBase: string; confirmUrl: string }) {
  const { assetBase, confirmUrl } = params;
  const site = assetBase.replace(/^https?:\/\//, "");
  const subject = "Bitte bestätige kurz deine E-Mail-Adresse";
  const title = "Nur noch ein Klick";
  const lead = "Dann schreiben wir dir, wenn es etwas Neues zu deinem Sternzeichen gibt.";
  const note = "Das warst du nicht? Dann mach einfach nichts. Du bekommst keine weiteren E-Mails.";

  const text = [title, lead, "", "Ja, ich möchte dabei sein:", confirmUrl, "", note, "", `${SITE_NAME} · ${site}`].join("\n");
  const rows = `${mailHead(title, lead)}
  <tr><td align="center" style="padding:0 28px 6px 28px;">${button(confirmUrl, "Ja, ich möchte dabei sein")}</td></tr>`;
  const html = mailShell({ subject, preview: lead, assetBase, rows, note });
  return { subject, text, html };
}
