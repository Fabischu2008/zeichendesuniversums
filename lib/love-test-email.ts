import { SITE_NAME } from "@/lib/brand";
import type { ZodiacSign } from "@/lib/astro/signs";
import { button, esc, GOLD, LILAC, SANS, SERIF } from "@/lib/horoscope-email";
import { LOVE_BY_SIGN, LOVE_GUIDE_PDF, LOVE_PATTERNS, type LovePatternKey } from "@/lib/love-test";
import { confirmLines, mailBox, mailPara, mailShell } from "@/lib/mail-layout";

const NOTE = "Der Test ist ein Spiegel zum Nachdenken, keine Diagnose.";

/** Ergebnis des Liebes-Tests mit dem Guide zum Herunterladen. */
export function buildLoveTestEmail(params: {
  pattern: LovePatternKey;
  sign: ZodiacSign;
  assetBase: string;
  confirmUrl?: string | null;
}) {
  const { sign, assetBase, confirmUrl } = params;
  const p = LOVE_PATTERNS[params.pattern];
  const love = LOVE_BY_SIGN[sign];
  const site = assetBase.replace(/^https?:\/\//, "");
  const guideUrl = `${assetBase}${LOVE_GUIDE_PDF}`;
  const pairUrl = `${assetBase}/tools/compatibility`;
  // Neutraler Betreff: Das Ergebnis soll nicht auf dem Sperrbildschirm stehen.
  const subject = "Dein Ergebnis ist da 💜";

  const text = [
    `Dein Liebesmuster: ${p.name}`,
    p.claim,
    "",
    p.text,
    p.why,
    "",
    `Sag diesen Satz: „${p.sentence}“`,
    "",
    `Probier das aus: ${p.step}`,
    "",
    `Als ${sign} in der Liebe: ${love.need}`,
    `Diesen Satz sagst du vielleicht zu selten: „${love.sentence}“`,
    "",
    "Dein Guide mit allen vier Mustern und sieben kleinen Schritten:",
    guideUrl,
    "",
    "Passt ihr zusammen? Die kostenlose Paaranalyse:",
    pairUrl,
    ...confirmLines(confirmUrl),
    "",
    NOTE,
    "",
    `${SITE_NAME} · ${site}`,
  ].join("\n");

  const rows = `
  <tr><td align="center" style="padding:4px 28px 26px 28px;">
    <p style="margin:0;font-family:${SERIF};font-size:18px;color:${GOLD};">${esc(SITE_NAME)}</p>
    <p style="margin:20px 0 0 0;font-family:${SANS};font-size:16px;color:${LILAC};">Dein Liebesmuster</p>
    <h1 style="margin:6px 0 0 0;font-family:${SERIF};font-size:38px;line-height:1.15;color:#ffffff;">${esc(p.name)}</h1>
    <p style="margin:12px 0 0 0;font-family:${SERIF};font-size:20px;line-height:1.5;color:${GOLD};">${esc(p.claim)}</p>
  </td></tr>
  ${mailBox("Was dahintersteckt", mailPara(`${p.text} ${p.why}`))}
  ${mailBox("Sag diesen Satz", mailPara(`„${p.sentence}“`))}
  ${mailBox("Probier das aus", mailPara(p.step))}
  ${mailBox(`Als ${sign} in der Liebe`, mailPara(`${love.need} Diesen Satz sagst du vielleicht zu selten: „${love.sentence}“`))}
  <tr><td align="center" style="padding:18px 28px 0 28px;">
    <p style="margin:0 0 20px 0;font-family:${SERIF};font-size:22px;line-height:1.4;color:#ffffff;">Dein Guide liegt bereit.</p>
    ${button(guideUrl, "Guide herunterladen")}
    <p style="margin:16px 0 0 0;font-family:${SANS};font-size:15px;line-height:1.6;color:${LILAC};">Alle vier Muster, alle zwölf Sternzeichen und sieben kleine Schritte für eine Woche.</p>
    <p style="margin:22px 0 0 0;font-family:${SANS};font-size:16px;line-height:1.6;color:${LILAC};">Passt ihr zusammen? <a href="${esc(pairUrl)}" style="color:${GOLD};font-weight:700;">Zur kostenlosen Paaranalyse</a></p>
  </td></tr>`;

  const html = mailShell({
    subject,
    preview: "Mit einem Satz, der dir hilft, und deinem Guide zum Herunterladen.",
    assetBase,
    rows,
    note: NOTE,
    confirmUrl,
  });

  return { subject, text, html };
}
