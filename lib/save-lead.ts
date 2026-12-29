import { Resend } from "resend";
import { buildLeadEmailBodies, leadEmailSubject } from "@/lib/email-lead";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";
import { sendLeadToSheet } from "@/lib/leads-sheet";

const DEFAULT_LEAD_TO_EMAIL = "zeichendesuniversums.info@gmail.com";

/**
 * Sichert eine Adresse in der Tabelle. Ist die Tabelle nicht erreichbar,
 * geht sie stattdessen per E-Mail ans eigene Postfach, damit nichts verloren geht.
 */
export async function saveLead(params: {
  source: string;
  email: string;
  page: string;
}): Promise<boolean> {
  const { source, email, page } = params;
  if (await sendLeadToSheet({ source, first_name: "", last_name: "", email, page })) return true;

  const apiKey = getResendApiKeyForProfileMail();
  if (!apiKey) return false;
  const { textBody, htmlBody } = buildLeadEmailBodies({
    resolvedSource: source,
    firstName: "",
    lastName: "",
    email,
    phoneRaw: "",
  });
  try {
    const result = await new Resend(apiKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [process.env.LEAD_TO_EMAIL?.trim() || DEFAULT_LEAD_TO_EMAIL],
      subject: leadEmailSubject("", "", source),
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
