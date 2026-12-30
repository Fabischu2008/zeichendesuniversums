import { Resend } from "resend";
import { SITE_NAME } from "@/lib/brand";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { PHOTO_KEEP_DAYS } from "@/lib/poster/product";
import { posterDownloadUrl, renderPosterForOrder, type PosterOrder } from "@/lib/poster/order";
import { DELIVERY_TIME, posterProductName } from "@/lib/poster/versions";
import { getSiteUrl } from "@/lib/site";

const SERIF = "'Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif";
const SANS = "-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

export async function sendPosterEmail(params: {
  to: string;
  sessionId: string;
  order: PosterOrder;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const { to, sessionId, order } = params;
  const apiKey = getResendApiKeyForProfileMail();
  if (!apiKey) return { ok: false, message: "E-Mail-Versand ist nicht konfiguriert (RESEND_API_KEY)." };
  const url = posterDownloadUrl(sessionId);
  if (!url) return { ok: false, message: "Download-Link nicht erzeugbar." };

  const site = getSiteUrl().replace(/\/+$/, "");
  const isCouple = order.kind === "paar";
  const heading = isCouple ? "Euer Paarposter ist da" : "Dein Himmelsposter ist da";
  const photoNote =
    order.kind === "paar" && order.photo
      ? `Euer Foto löschen wir nach ${PHOTO_KEEP_DAYS} Tagen automatisch. Bewahre den Anhang deshalb gut auf.`
      : "";
  const consent =
    "Du hast zugestimmt, dass wir den digitalen Inhalt sofort bereitstellen, und zur Kenntnis genommen, dass dein Widerrufsrecht für diesen digitalen Inhalt damit erlischt.";
  const print =
    "Zum Drucken: Das Poster ist 30 x 40 cm groß und passt in Standardrahmen. Jeder Fotoladen oder Copyshop kann es drucken. Zu Hause passt es etwas kleiner auch auf A4 (21 x 28 cm).";
  const text = [`${heading}.`, "", "Hier herunterladen:", url, "", print, "", "Im Anhang liegt es zusätzlich.", ...(photoNote ? ["", photoNote] : []), "", consent, "", `${SITE_NAME} · ${site}/widerruf · ${site}/impressum`].join("\n");
  const p = (t: string, size = 16, color = "#c9bedf") =>
    `<p style="margin:0 0 18px 0;font-family:${SANS};font-size:${size}px;line-height:1.6;color:${color};">${t}</p>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;background:#140b26;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#140b26"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;">
<tr><td><img src="${site}/images/email/kopf.jpg" width="600" alt="${SITE_NAME}" style="display:block;width:100%;height:auto;border:0;"/></td></tr>
<tr><td align="center" style="padding:4px 28px 40px 28px;">
<h1 style="margin:0 0 14px 0;font-family:${SERIF};font-size:32px;line-height:1.2;color:#ffffff;">${heading}</h1>
${p("So stand der Himmel in diesem einen Moment. Jetzt kannst du ihn aufhängen oder verschenken.")}
<a href="${url}" style="display:inline-block;margin:6px 0 26px 0;background:#f2c14e;color:#140b26;font-family:${SANS};font-size:17px;font-weight:700;text-decoration:none;padding:16px 30px;border-radius:999px;">Poster herunterladen</a>
${p(print)}${p("Im Anhang liegt es zusätzlich.")}${photoNote ? p(photoNote) : ""}${p(consent, 13, "#a99bc4")}
<p style="margin:0;font-family:${SANS};font-size:13px;"><a href="${site}/widerruf" style="color:#a99bc4;">Widerruf</a> · <a href="${site}/impressum" style="color:#a99bc4;">Impressum</a></p>
</td></tr></table></td></tr></table></body></html>`;

  try {
    const pdf = await renderPosterForOrder(order);
    const result = await new Resend(apiKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [to],
      subject: `${heading} ✨`,
      text,
      html,
      attachments: [{ filename: isCouple ? "Paarposter.pdf" : "Himmelsposter.pdf", content: Buffer.from(pdf).toString("base64") }],
    });
    return result.error ? { ok: false, message: result.error.message } : { ok: true };
  } catch (e) {
    console.error("[poster/email]", e);
    return { ok: false, message: e instanceof Error ? e.message : "Versand fehlgeschlagen." };
  }
}

const escapeHtml = (t: string) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

/** Bestätigung für ein gedrucktes Poster, das per Post kommt. */
export async function sendPrintedPosterEmail(params: {
  to: string;
  order: PosterOrder;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const { to, order } = params;
  const apiKey = getResendApiKeyForProfileMail();
  if (!apiKey) return { ok: false, message: "E-Mail-Versand ist nicht konfiguriert (RESEND_API_KEY)." };
  const site = getSiteUrl().replace(/\/+$/, "");
  const s = order.shipping;
  const address = s ? [s.name, s.line1, s.line2, `${s.postalCode} ${s.city}`].filter(Boolean) : [];
  const product = `${posterProductName(order.kind, order.version, order.frame)}, 30 x 40 cm`;
  const heading = order.kind === "paar" ? "Euer Poster wird jetzt gedruckt" : "Dein Poster wird jetzt gedruckt";
  const intro = "Danke für deine Bestellung. Dein Poster wird eigens für dich angefertigt.";
  const time = `Lieferzeit: ${DELIVERY_TIME}.`;
  const help = "Stimmt etwas an der Adresse nicht? Dann antworte bitte sofort auf diese E-Mail.";
  const text = [`${heading}.`, "", intro, "", product, time, "", "Lieferadresse:", ...address, "", help, "", `${SITE_NAME} · ${site}/impressum`].join("\n");
  const p = (t: string) => `<p style="margin:0 0 18px 0;font-family:${SANS};font-size:16px;line-height:1.6;color:#c9bedf;">${t}</p>`;
  const html = `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/></head>
<body style="margin:0;background:#140b26;"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" bgcolor="#140b26"><tr><td align="center">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;">
<tr><td><img src="${site}/images/email/kopf.jpg" width="600" alt="${SITE_NAME}" style="display:block;width:100%;height:auto;border:0;"/></td></tr>
<tr><td align="center" style="padding:4px 28px 40px 28px;">
<h1 style="margin:0 0 14px 0;font-family:${SERIF};font-size:32px;line-height:1.2;color:#ffffff;">${heading}</h1>
${p(intro)}${p(`<strong style="color:#f2c14e;">${escapeHtml(product)}</strong><br/>${time}`)}${p(`Lieferadresse:<br/>${address.map(escapeHtml).join("<br/>")}`)}${p(help)}
<p style="margin:0;font-family:${SANS};font-size:13px;"><a href="${site}/widerruf" style="color:#a99bc4;">Widerruf</a> · <a href="${site}/impressum" style="color:#a99bc4;">Impressum</a></p>
</td></tr></table></td></tr></table></body></html>`;
  try {
    const result = await new Resend(apiKey).emails.send({ from: getResendFromForProfileMail(), to: [to], subject: `${heading} ✨`, text, html });
    return result.error ? { ok: false, message: result.error.message } : { ok: true };
  } catch (e) {
    console.error("[poster/email] Druck", e);
    return { ok: false, message: e instanceof Error ? e.message : "Versand fehlgeschlagen." };
  }
}
