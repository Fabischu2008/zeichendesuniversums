export type SheetLeadPayload = {
  source: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  page?: string;
};

/**
 * Trägt einen Kontakt über den Make-Webhook in die Google-Tabelle ein.
 * Gibt `false` zurück, wenn der Webhook fehlt oder nicht antwortet; wirft nie.
 */
export async function sendLeadToSheet(payload: SheetLeadPayload): Promise<boolean> {
  /** Read at request time — top-level `process.env.*` can be inlined empty at build on Vercel. */
  const webhookUrl = process.env.LEADS_WEBHOOK_URL?.trim() || "";
  if (!webhookUrl) return false;
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        created_at: new Date().toISOString(),
        ...payload,
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      console.warn("[leads-sheet] HTTP", res.status, await res.text().catch(() => ""));
      return false;
    }
    return true;
  } catch (e) {
    console.error("[leads-sheet] Webhook fehlgeschlagen:", e);
    return false;
  }
}
