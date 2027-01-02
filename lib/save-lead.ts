import { Resend } from "resend";
import { buildLeadEmailBodies } from "@/lib/email-lead";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { sendLeadToSheet } from "@/lib/leads-sheet";

const DEFAULT_LEAD_TO_EMAIL = "zeichendesuniversums.info@gmail.com";

/** Lesbare Herkunft für den Betreff der Benachrichtigung. */
const SOURCE_LABEL: Record<string, string> = {
  horoskop: "Horoskop",
  horoskop_newsletter_offen: "Horoskop, Newsletter noch nicht bestätigt",
  wort_2027: "Wort für 2027",
  wort_2027_newsletter_offen: "Wort für 2027, Newsletter noch nicht bestätigt",
  liebes_test: "Liebes-Test",
  liebes_test_newsletter_offen: "Liebes-Test, Newsletter noch nicht bestätigt",
  guide: "Kostenloser Guide",
  guide_newsletter_offen: "Kostenloser Guide, Newsletter noch nicht bestätigt",
  newsletter_offen: "Newsletter noch nicht bestätigt",
  newsletter_bestaetigt: "Newsletter bestätigt",
  newsletter_abgemeldet: "Newsletter ABGEMELDET, bitte nicht mehr anschreiben",
};

/**
 * Sichert eine Adresse in der Tabelle. Mit `notify` geht zusätzlich immer eine
 * Benachrichtigung ans eigene Postfach. Ohne `notify` nur dann, wenn die Tabelle
 * nicht erreichbar ist, damit nichts verloren geht.
 */
export async function saveLead(params: {
  source: string;
  email: string;
  page: string;
  firstName?: string;
  notify?: boolean;
}): Promise<boolean> {
  const { source, email, page, firstName = "", notify = false } = params;
  const toSheet = sendLeadToSheet({ source, first_name: firstName, last_name: "", email, page });
  if (notify) {
    const [inSheet, mailed] = await Promise.all([toSheet, sendLeadMail(source, email, firstName)]);
    return inSheet || mailed;
  }
  return (await toSheet) || sendLeadMail(source, email, firstName);
}

async function sendLeadMail(source: string, email: string, firstName: string): Promise<boolean> {
  const apiKey = getResendApiKeyForProfileMail();
  if (!apiKey) return false;
  const label = SOURCE_LABEL[source] ?? source;
  const { textBody, htmlBody } = buildLeadEmailBodies({
    resolvedSource: label,
    firstName,
    lastName: "",
    email,
    phoneRaw: "",
  });
  try {
    const result = await new Resend(apiKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [process.env.LEAD_TO_EMAIL?.trim() || DEFAULT_LEAD_TO_EMAIL],
      subject: `Neue Adresse: ${firstName || email} (${label})`,
      text: textBody,
      html: htmlBody,
      replyTo: email,
    });
    if (result.error) console.error("[save-lead] Resend:", result.error.message);
    return !result.error;
  } catch (e) {
    console.error("[save-lead]", e);
    return false;
  }
}
