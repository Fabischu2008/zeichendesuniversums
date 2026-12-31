import { SITE_NAME } from "@/lib/brand";
import { esc, GOLD, LILAC, NIGHT, NIGHT_SOFT, SANS, SERIF } from "@/lib/horoscope-email";

/** Bausteine für die kostenlosen Mails, im Stil der Horoskop-Mail. */
export function mailBox(title: string, inner: string) {
  return `
<tr><td style="padding:0 28px 14px 28px;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:${NIGHT_SOFT};border:1px solid #5a4630;border-radius:18px;"><tr><td style="padding:20px 22px;">
    <p style="margin:0 0 8px 0;font-family:${SERIF};font-size:20px;font-weight:700;color:${GOLD};">${esc(title)}</p>
    ${inner}
  </td></tr></table>
</td></tr>`;
}

export function mailPara(text: string) {
  return `<p style="margin:0;font-family:${SANS};font-size:16px;line-height:1.6;color:${LILAC};">${esc(text)}</p>`;
}

/** Bestätigung für das freiwillige Häkchen (Double-Opt-in). */
export function confirmLines(confirmUrl?: string | null) {
  return confirmUrl
    ? ["", "Du möchtest auch Neuigkeiten zu deinem Sternzeichen bekommen? Bestätige es hier:", confirmUrl]
    : [];
}

export function mailShell(params: {
  subject: string;
  preview: string;
  assetBase: string;
  /** Fertige Tabellenzeilen. */
  rows: string;
  note: string;
  confirmUrl?: string | null;
}) {
  const { subject, preview, assetBase, rows, note, confirmUrl } = params;
  const site = assetBase.replace(/^https?:\/\//, "");
  return `<!DOCTYPE html>
<html lang="de">
<head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><meta name="color-scheme" content="dark"/><title>${esc(subject)}</title></head>
<body style="margin:0;padding:0;background:${NIGHT};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${NIGHT};">${esc(preview)}</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="${NIGHT}" style="background:${NIGHT};">
<tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;">
  <tr><td><a href="${esc(assetBase)}"><img src="${esc(`${assetBase}/images/email/kopf.jpg`)}" width="600" alt="${esc(SITE_NAME)}" style="display:block;width:100%;height:auto;border:0;color:${GOLD};font-family:${SERIF};font-size:24px;"/></a></td></tr>
  ${rows}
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
    <p style="margin:0;font-family:${SANS};font-size:13px;line-height:1.7;color:#a99bc4;">${esc(note)}</p>
    <p style="margin:14px 0 0 0;font-family:${SANS};font-size:13px;color:#a99bc4;"><a href="${esc(assetBase)}" style="color:${GOLD};">${esc(site)}</a> · <a href="${esc(`${assetBase}/impressum`)}" style="color:#a99bc4;">Impressum</a> · <a href="${esc(`${assetBase}/datenschutz`)}" style="color:#a99bc4;">Datenschutz</a></p>
  </td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}
