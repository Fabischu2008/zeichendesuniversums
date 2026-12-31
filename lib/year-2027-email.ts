import { SITE_NAME } from "@/lib/brand";
import type { ZodiacSign } from "@/lib/astro/signs";
import {
  button,
  esc,
  GOLD,
  LILAC,
  NIGHT,
  NIGHT_SOFT,
  SANS,
  SERIF,
  SIGN_ICON,
} from "@/lib/horoscope-email";
import { YEAR_2027 } from "@/lib/year-2027";

function box(title: string, inner: string) {
  return `
<tr><td style="padding:0 28px 14px 28px;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${NIGHT_SOFT};border:1px solid #5a4630;border-radius:18px;"><tr><td style="padding:20px 22px;">
    <p style="margin:0 0 8px 0;font-family:${SERIF};font-size:20px;font-weight:700;color:${GOLD};">${esc(title)}</p>
    ${inner}
  </td></tr></table>
</td></tr>`;
}

function para(text: string) {
  return `<p style="margin:0;font-family:${SANS};font-size:16px;line-height:1.6;color:${LILAC};">${esc(text)}</p>`;
}

/** Wort, Tage und Frage für 2027 zum Aufheben, im Stil der Horoskop-Mail. */
export function buildYear2027Email(params: {
  sign: ZodiacSign;
  assetBase: string;
  /** Nur gesetzt, wenn das freiwillige Häkchen aktiv war. */
  confirmUrl?: string | null;
}) {
  const { sign, assetBase, confirmUrl } = params;
  const y = YEAR_2027[sign];
  const site = assetBase.replace(/^https?:\/\//, "");
  const chartUrl = `${assetBase}/tools/birth-chart`;
  const subject = `Dein Wort für 2027: ${y.word} ✨`;

  const text = [
    `${sign}, dein Wort für 2027 ist: ${y.word}`,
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
    ...(confirmUrl
      ? ["", "Du möchtest auch Neuigkeiten zu deinem Sternzeichen bekommen? Bestätige es hier:", confirmUrl]
      : []),
    "",
    "Astrologie ist ein Spiegel zur Selbstreflexion, keine gesicherte Vorhersage.",
    "",
    `${SITE_NAME} · ${site}`,
  ].join("\n");

  const dates = y.dates
    .map(
      (d) =>
        `<p style="margin:0 0 10px 0;font-family:${SANS};font-size:16px;line-height:1.5;color:${LILAC};"><strong style="color:#ffffff;">${esc(d.date)}</strong><br/>${esc(d.label)}</p>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="color-scheme" content="dark"/><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${NIGHT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${NIGHT};">${esc(y.lead)} Mit deinen wichtigsten Tagen zum Aufheben.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${NIGHT}" style="background:${NIGHT};">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;">
  <tr><td><a href="${esc(assetBase)}"><img src="${esc(`${assetBase}/images/email/kopf.jpg`)}" width="600" alt="${esc(SITE_NAME)}" style="display:block;width:100%;height:auto;border:0;color:${GOLD};font-family:${SERIF};font-size:24px;"/></a></td></tr>
  <tr><td align="center" style="padding:4px 28px 26px 28px;">
    <p style="margin:0;font-family:${SERIF};font-size:18px;color:${GOLD};">${esc(SITE_NAME)}</p>
    <img src="${esc(`${assetBase}/images/email/${SIGN_ICON[sign]}.png`)}" width="56" height="56" alt="" style="display:block;border:0;margin:20px auto 0 auto;"/>
    <p style="margin:12px 0 0 0;font-family:${SANS};font-size:16px;color:${LILAC};">${esc(sign)}, dein Wort für 2027</p>
    <h1 style="margin:6px 0 0 0;font-family:${SERIF};font-size:42px;line-height:1.15;color:#ffffff;">${esc(y.word)}</h1>
    <p style="margin:12px 0 0 0;font-family:${SERIF};font-size:20px;line-height:1.5;color:${GOLD};">${esc(y.lead)}</p>
  </td></tr>
  ${box("Was dahintersteckt", para(y.body))}
  ${box("Merk dir diese Tage", dates)}
  ${box("Das darf gehen", para(y.letGo))}
  ${box("Deine Frage für 2027", para(y.question))}
  <tr><td align="center" style="padding:18px 28px 0 28px;">
    <p style="margin:0 0 20px 0;font-family:${SERIF};font-size:22px;line-height:1.4;color:#ffffff;">Dein Sternzeichen ist nur ein Teil von dir.</p>
    ${button(chartUrl, "Mein ganzes Horoskop holen")}
    <p style="margin:16px 0 0 0;font-family:${SANS};font-size:15px;line-height:1.6;color:${LILAC};">Mit Mond, Aszendent und allen Planeten. Kostenlos.</p>
  </td></tr>
  ${
    confirmUrl
      ? `<tr><td style="padding:30px 28px 0 28px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid ${GOLD};border-radius:18px;"><tr><td align="center" style="padding:22px;">
      <p style="margin:0;font-family:${SERIF};font-size:20px;color:#ffffff;">Nur noch ein Klick</p>
      <p style="margin:8px 0 14px 0;font-family:${SANS};font-size:15px;line-height:1.6;color:${LILAC};">Du wolltest Neuigkeiten und Angebote zu deinem Sternzeichen bekommen. Bestätige das bitte kurz.</p>
      <a href="${esc(confirmUrl)}" style="font-family:${SANS};font-size:16px;font-weight:700;color:${GOLD};">Ja, ich möchte dabei sein</a>
    </td></tr></table>
  </td></tr>`
      : ""
  }
  <tr><td align="center" style="padding:34px 28px 40px 28px;">
    <p style="margin:0;font-family:${SANS};font-size:13px;line-height:1.7;color:#a99bc4;">Astrologie ist ein Spiegel zur Selbstreflexion, keine gesicherte Vorhersage.</p>
    <p style="margin:14px 0 0 0;font-family:${SANS};font-size:13px;color:#a99bc4;"><a href="${esc(assetBase)}" style="color:${GOLD};">${esc(site)}</a> · <a href="${esc(`${assetBase}/impressum`)}" style="color:#a99bc4;">Impressum</a> · <a href="${esc(`${assetBase}/datenschutz`)}" style="color:#a99bc4;">Datenschutz</a></p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  return { subject, text, html };
}
