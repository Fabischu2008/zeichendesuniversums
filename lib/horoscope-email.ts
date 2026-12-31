import { SITE_NAME } from "@/lib/brand";
import type { ReadingRow } from "@/lib/astro/simple-reading";
import type { ZodiacSign } from "@/lib/astro/signs";

export const NIGHT = "#140b26";
export const NIGHT_SOFT = "#221440";
export const GOLD = "#f2c14e";
export const LILAC = "#c9bedf";
export const SERIF = "'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif";
export const SANS = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export const SIGN_ICON: Record<ZodiacSign, string> = {
  Widder: "widder",
  Stier: "stier",
  Zwillinge: "zwillinge",
  Krebs: "krebs",
  Löwe: "loewe",
  Jungfrau: "jungfrau",
  Waage: "waage",
  Skorpion: "skorpion",
  Schütze: "schuetze",
  Steinbock: "steinbock",
  Wassermann: "wassermann",
  Fische: "fische",
};

export function esc(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function button(href: string, label: string) {
  return `<a href="${esc(href)}" style="display:inline-block;background:${GOLD};color:${NIGHT};font-family:${SANS};font-size:17px;font-weight:700;text-decoration:none;padding:16px 30px;border-radius:999px;">${esc(label)}</a>`;
}

function placementRow(row: ReadingRow, assetBase: string) {
  return `
<tr><td style="padding:0 28px 14px 28px;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${NIGHT_SOFT};border:1px solid #5a4630;border-radius:18px;">
    <tr>
      <td width="84" align="center" valign="middle" style="padding:18px 0 18px 14px;">
        <img src="${esc(`${assetBase}/images/email/${SIGN_ICON[row.sign]}.png`)}" width="48" height="48" alt="" style="display:block;border:0;"/>
      </td>
      <td valign="middle" style="padding:18px 20px 18px 14px;">
        <p style="margin:0;font-family:${SANS};font-size:13px;letter-spacing:1px;color:${GOLD};">${esc(row.theme)}</p>
        <p style="margin:4px 0 0 0;font-family:${SERIF};font-size:21px;font-weight:700;color:#ffffff;">${esc(row.name)} in ${esc(row.sign)}</p>
        <p style="margin:6px 0 0 0;font-family:${SANS};font-size:16px;line-height:1.5;color:${LILAC};">${esc(row.text)}</p>
      </td>
    </tr>
  </table>
</td></tr>`;
}

/** E-Mail mit dem persönlichen Horoskop, im Stil der Website. */
export function buildHoroscopeEmail(params: {
  /** Freiwillig, bereits bereinigt. */
  firstName?: string;
  reading: ReadingRow[];
  profileUrl: string;
  assetBase: string;
  hasAttachment: boolean;
  /** Nur gesetzt, wenn das freiwillige Häkchen aktiv war. */
  confirmUrl?: string | null;
}) {
  const { firstName = "", reading, profileUrl, assetBase, hasAttachment, confirmUrl } = params;
  const big3 = reading.slice(0, 3);
  const title = firstName ? `${firstName}, dein Horoskop ist da` : "Dein Horoskop ist da";
  const subject = `${title} ✨`;
  const preview = `${big3.map((r) => `${r.name} in ${r.sign}`).join(", ")}. Und das ist erst der Anfang.`;
  const site = assetBase.replace(/^https?:\/\//, "");
  const attachmentText = hasAttachment
    ? "Im Anhang liegt es zusätzlich zum Herunterladen, Ausdrucken und Aufheben."
    : "";

  const text = [
    `${title}.`,
    "",
    "So stand der Himmel, als du geboren wurdest:",
    "",
    ...big3.map((r) => `${r.name} in ${r.sign}: ${r.text}`),
    "",
    "Dein ganzes Horoskop mit allen Planeten und Häusern:",
    profileUrl,
    ...(attachmentText ? ["", attachmentText] : []),
    ...(confirmUrl
      ? ["", "Du möchtest auch Neuigkeiten zu deinem Sternzeichen bekommen? Bestätige es hier:", confirmUrl]
      : []),
    "",
    "Der Link gehört nur dir. Er enthält deine Geburtsdaten, teile ihn deshalb nicht öffentlich.",
    "Astrologie ist ein Spiegel zur Selbstreflexion, keine gesicherte Vorhersage.",
    "",
    `${SITE_NAME} · ${site}`,
  ].join("\n");

  const html = `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="color-scheme" content="dark"/><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${NIGHT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${NIGHT};">${esc(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${NIGHT}" style="background:${NIGHT};">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;">
  <tr><td><a href="${esc(assetBase)}"><img src="${esc(`${assetBase}/images/email/kopf.jpg`)}" width="600" alt="${esc(SITE_NAME)}" style="display:block;width:100%;height:auto;border:0;color:${GOLD};font-family:${SERIF};font-size:24px;"/></a></td></tr>
  <tr><td align="center" style="padding:4px 28px 0 28px;">
    <p style="margin:0;font-family:${SERIF};font-size:18px;color:${GOLD};">${esc(SITE_NAME)}</p>
    <h1 style="margin:12px 0 0 0;font-family:${SERIF};font-size:34px;line-height:1.2;color:#ffffff;">${esc(title)}</h1>
    <p style="margin:14px 0 26px 0;font-family:${SANS};font-size:17px;line-height:1.6;color:${LILAC};">In dem Moment, als du geboren wurdest, stand der Himmel genau so. Schau, was er über dich erzählt.</p>
  </td></tr>
  ${big3.map((r) => placementRow(r, assetBase)).join("")}
  <tr><td align="center" style="padding:18px 28px 0 28px;">
    <p style="margin:0 0 20px 0;font-family:${SERIF};font-size:22px;line-height:1.4;color:#ffffff;">Doch du bist mehr als diese drei Zeichen.</p>
    ${button(profileUrl, "Mein ganzes Horoskop öffnen")}
    <p style="margin:18px 0 0 0;font-family:${SANS};font-size:15px;line-height:1.6;color:${LILAC};">Mit allen Planeten, allen Häusern und deinem Geburtsbild. ${esc(attachmentText)}</p>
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
    <p style="margin:0 0 12px 0;font-size:18px;letter-spacing:8px;color:${GOLD};">&#10022; &#10022; &#10022;</p>
    <p style="margin:0;font-family:${SANS};font-size:13px;line-height:1.7;color:#a99bc4;">Der Link gehört nur dir. Er enthält deine Geburtsdaten, teile ihn deshalb nicht öffentlich.<br/>Astrologie ist ein Spiegel zur Selbstreflexion, keine gesicherte Vorhersage.</p>
    <p style="margin:14px 0 0 0;font-family:${SANS};font-size:13px;color:#a99bc4;"><a href="${esc(assetBase)}" style="color:${GOLD};">${esc(site)}</a> · <a href="${esc(`${assetBase}/impressum`)}" style="color:#a99bc4;">Impressum</a> · <a href="${esc(`${assetBase}/datenschutz`)}" style="color:#a99bc4;">Datenschutz</a></p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;

  return { subject, text, html };
}
