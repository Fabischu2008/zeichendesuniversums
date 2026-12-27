import { Resend } from "resend";
import {
  bookDownloadName,
  bookFileExists,
  readBookPdf,
} from "@/lib/book-file";
import { getProductById } from "@/lib/cms";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { isValidProfileEmail } from "@/lib/email-profile-access";

function escapeHtml(text: string) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendBookAccessEmail(params: {
  to: string;
  productId: string;
  downloadUrl: string;
  includeCall: boolean;
  digitalWithdrawalConsent?: boolean;
}): Promise<{ ok: true } | { ok: false; message: string }> {
  const { to, productId, downloadUrl, includeCall, digitalWithdrawalConsent } = params;
  if (!to || !isValidProfileEmail(to)) {
    return { ok: false, message: "Keine gültige Kunden-E-Mail." };
  }
  if (!downloadUrl.startsWith("http")) {
    return { ok: false, message: "Ungültiger Download-Link." };
  }
  if (!(await bookFileExists(productId))) {
    return {
      ok: false,
      message:
        "Buchdatei fehlt im Blob-Speicher. Ohne Datei kein Versand.",
    };
  }

  const apiKey = getResendApiKeyForProfileMail();
  const from = getResendFromForProfileMail();
  if (!apiKey) {
    return {
      ok: false,
      message: "E-Mail-Versand ist nicht konfiguriert (RESEND_API_KEY).",
    };
  }

  const bookName = getProductById(productId)?.name ?? "Dein Sternzeichen in Balance";
  const subject = includeCall
    ? "Dein Buch + der nächste Schritt zum Call"
    : `Dein Buch: ${bookName}`;
  const callHint = includeCall
    ? "\n\nFür den Perspektivenwechsel öffne die Success-Seite oder Calendly und wähle deinen Termin."
    : "";
  const consentHint = digitalWithdrawalConsent
    ? "\n\nDu hast zugestimmt, dass wir den digitalen Inhalt sofort bereitstellen, und zur Kenntnis genommen, dass dein Widerrufsrecht für diesen digitalen Inhalt damit erlischt." +
      (includeCall
        ? " Für den persönlichen Call gilt diese Zustimmung nicht als Erlöschen des Widerrufsrechts."
        : "")
    : "";
  const text = [
    "Hallo,",
    "",
    `hier ist dein Buch „${includeCall ? "Dein Sternzeichen in Balance" : bookName}“.`,
    "",
    downloadUrl,
    "",
    "Bitte den Link nicht öffentlich teilen.",
    consentHint.trim(),
    callHint.trim(),
    "",
    "Viele Grüße",
    "Zeichen des Universums",
  ]
    .filter((line) => line !== "")
    .join("\n");

  const href = downloadUrl.replace(/"/g, "&quot;");
  const html = `
    <p>Hallo,</p>
    <p>hier ist dein Buch <strong>${escapeHtml(includeCall ? "Dein Sternzeichen in Balance" : bookName)}</strong>.</p>
    <p><a href="${href}">${escapeHtml(downloadUrl)}</a></p>
    <p>Bitte teile den Link nicht öffentlich.</p>
    ${
      digitalWithdrawalConsent
        ? `<p>Du hast zugestimmt, dass wir den digitalen Inhalt sofort bereitstellen, und zur Kenntnis genommen, dass dein Widerrufsrecht für diesen digitalen Inhalt damit erlischt.${
            includeCall
              ? " Für den persönlichen Call gilt diese Zustimmung nicht als Erlöschen des Widerrufsrechts."
              : ""
          }</p>`
        : ""
    }
    ${
      includeCall
        ? "<p>Für den Perspektivenwechsel wählst du als Nächstes deinen Termin.</p>"
        : ""
    }
  `;

  const file = await readBookPdf(productId);
  if (!file.ok) {
    return { ok: false, message: file.message };
  }

  // Resend-Limit im Blick: große Dateien nur als Link, nicht als Anhang.
  const attachments =
    file.buffer.byteLength <= 15 * 1024 * 1024
      ? [
          {
            filename: bookDownloadName(productId),
            content: file.buffer.toString("base64"),
          },
        ]
      : undefined;

  const resend = new Resend(apiKey);
  try {
    const result = await resend.emails.send({
      from,
      to: [to],
      subject,
      text,
      html,
      ...(attachments ? { attachments } : {}),
    });
    if (result.error) {
      return { ok: false, message: result.error.message || "Versand fehlgeschlagen." };
    }
    return { ok: true };
  } catch (e) {
    console.error("[email-book-access]", e);
    return { ok: false, message: "Versand fehlgeschlagen." };
  }
}
