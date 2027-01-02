import { SITE_NAME } from "@/lib/brand";
import type { ZodiacSign } from "@/lib/astro/signs";
import { button, esc, GOLD, LILAC, SANS, SERIF, SIGN_ICON } from "@/lib/horoscope-email";
import { confirmLines, mailBox, mailPara, mailShell } from "@/lib/mail-layout";
import { YEAR_2027 } from "@/lib/year-2027";

const NOTE = "Astrologie ist ein Spiegel zur Selbstreflexion, keine gesicherte Vorhersage.";

/** Wort, Tage und Frage für 2027 zum Aufheben, im Stil der Horoskop-Mail. */
export function buildYear2027Email(params: {
  sign: ZodiacSign;
  /** Freiwillig, für die persönliche Anrede. */
  firstName?: string;
  assetBase: string;
  /** Nur gesetzt, wenn das freiwillige Häkchen aktiv war. */
  confirmUrl?: string | null;
}) {
  const { sign, firstName, assetBase, confirmUrl } = params;
  const who = firstName || sign;
  const y = YEAR_2027[sign];
  const site = assetBase.replace(/^https?:\/\//, "");
  const chartUrl = `${assetBase}/tools/birth-chart`;
  const subject = `Dein Wort für 2027: ${y.word} ✨`;

  const text = [
    `${who}, dein Wort für 2027 ist: ${y.word}`,
    y.lead,
    "",
    y.body,
    "",
    "Merk dir diese Tage:",
    ...y.dates.map((d) => `${d.date}: ${d.label}`),
    "",
    `Das darf gehen: ${y.letGo}`,
    "",
    `Deine Frage für 2027: ${y.question}`,
    "",
    "Dein Sternzeichen ist nur ein Teil von dir. Dein ganzes Horoskop bekommst du kostenlos hier:",
    chartUrl,
    ...confirmLines(confirmUrl),
    "",
    NOTE,
    "",
    `${SITE_NAME} · ${site}`,
  ].join("\n");

  const dates = y.dates
    .map(
      (d) =>
        `<p style="margin:0 0 10px 0;font-family:${SANS};font-size:16px;line-height:1.5;color:${LILAC};"><strong style="color:#ffffff;">${esc(d.date)}</strong><br/>${esc(d.label)}</p>`,
    )
    .join("");

  const rows = `
  <tr><td align="center" style="padding:4px 28px 26px 28px;">
    <p style="margin:0;font-family:${SERIF};font-size:18px;color:${GOLD};">${esc(SITE_NAME)}</p>
    <img src="${esc(`${assetBase}/images/email/${SIGN_ICON[sign]}.png`)}" width="56" height="56" alt="" style="display:block;border:0;margin:20px auto 0 auto;"/>
    <p style="margin:12px 0 0 0;font-family:${SANS};font-size:16px;color:${LILAC};">${esc(who)}, dein Wort für 2027</p>
    <h1 style="margin:6px 0 0 0;font-family:${SERIF};font-size:42px;line-height:1.15;color:#ffffff;">${esc(y.word)}</h1>
    <p style="margin:12px 0 0 0;font-family:${SERIF};font-size:20px;line-height:1.5;color:${GOLD};">${esc(y.lead)}</p>
  </td></tr>
  ${mailBox("Was dahintersteckt", mailPara(y.body))}
  ${mailBox("Merk dir diese Tage", dates)}
  ${mailBox("Das darf gehen", mailPara(y.letGo))}
  ${mailBox("Deine Frage für 2027", mailPara(y.question))}
  <tr><td align="center" style="padding:18px 28px 0 28px;">
    <p style="margin:0 0 20px 0;font-family:${SERIF};font-size:22px;line-height:1.4;color:#ffffff;">Dein Sternzeichen ist nur ein Teil von dir.</p>
    ${button(chartUrl, "Mein ganzes Horoskop holen")}
    <p style="margin:16px 0 0 0;font-family:${SANS};font-size:15px;line-height:1.6;color:${LILAC};">Mit Mond, Aszendent und allen Planeten. Kostenlos.</p>
  </td></tr>`;

  const html = mailShell({
    subject,
    preview: `${y.lead} Mit deinen wichtigsten Tagen zum Aufheben.`,
    assetBase,
    rows,
    note: NOTE,
    confirmUrl,
  });

  return { subject, text, html };
}
