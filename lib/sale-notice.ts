import { Resend } from "resend";
import Stripe from "stripe";
import { getProductById } from "@/lib/cms";
import { getResendApiKeyForProfileMail } from "@/lib/email-resend-env";
import { getResendFromForProfileMail } from "@/lib/email-resend-from";

/** Der Teil einer Checkout-Session, den die Verkaufs-Mail braucht. */
export type SaleSession = Pick<
  Stripe.Checkout.Session,
  "id" | "amount_total" | "payment_status" | "metadata" | "created"
>;

const euro = (cents: number) =>
  new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(cents / 100);

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function productName(session: SaleSession): string {
  const id = session.metadata?.productId || session.metadata?.cms_product_id || "";
  return getProductById(id)?.name || id || "Unbekanntes Produkt";
}

/** Betreff und Text der Mail an uns: was gerade verkauft wurde und was bisher. */
export function buildSaleNotice(sale: SaleSession, all: readonly SaleSession[]) {
  const sessions = all.some((s) => s.id === sale.id) ? all : [sale, ...all];
  const sold = new Map<string, number>();
  let count = 0;
  let sum = 0;
  let gifts = 0;
  for (const s of sessions) {
    if (s.payment_status === "unpaid") continue;
    if (!s.amount_total) {
      gifts += 1;
      continue;
    }
    const name = productName(s);
    sold.set(name, (sold.get(name) ?? 0) + 1);
    count += 1;
    sum += s.amount_total;
  }

  const name = productName(sale);
  const amount = sale.amount_total ?? 0;
  const when = new Intl.DateTimeFormat("de-DE", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Europe/Berlin",
  }).format(new Date(sale.created * 1000));
  const list = [...sold].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "de"));

  const subject = amount
    ? `Verkauft: ${name} (${euro(amount)})`
    : `Mit Code verschenkt: ${name}`;
  const lines = [
    amount ? "Ihr habt etwas verkauft!" : "Jemand hat einen Gratis-Code eingelöst.",
    "",
    `Produkt: ${name}`,
    `Betrag: ${euro(amount)}`,
    `Zeit: ${when} Uhr`,
    "",
    "Bisher verkauft:",
    ...(list.length ? list.map(([n, c]) => `${c} x ${n}`) : ["Noch nichts"]),
    "",
    `Zusammen: ${count} ${count === 1 ? "Verkauf" : "Verkäufe"}, ${euro(sum)}`,
    ...(gifts ? [`Dazu mit Gratis-Code: ${gifts}`] : []),
    "",
    "Gebühren und Rückzahlungen sind hier nicht abgezogen. Die genauen Zahlen stehen in Stripe.",
  ];
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#1a1028">${lines
    .map((l) => (l ? escapeHtml(l) : "&nbsp;"))
    .join("<br/>")}</div>`;
  return { subject, text: lines.join("\n"), html };
}

/**
 * Meldet einen ausgelieferten Kauf ans eigene Postfach. Wirft nie: Die
 * Auslieferung an den Kunden ist schon erledigt und darf hieran nicht scheitern.
 */
export async function sendSaleNotice(sessionId: string): Promise<void> {
  const stripeKey = process.env.STRIPE_SECRET_KEY?.trim();
  const apiKey = getResendApiKeyForProfileMail();
  if (!stripeKey || !apiKey) return;
  try {
    const stripe = new Stripe(stripeKey);
    const sale = await stripe.checkout.sessions.retrieve(sessionId);
    let all: SaleSession[] = [];
    try {
      all = await stripe.checkout.sessions
        .list({ status: "complete", limit: 100 })
        .autoPagingToArray({ limit: 2000 });
    } catch (e) {
      console.error("[sale-notice] Übersicht nicht abrufbar", e);
    }
    const result = await new Resend(apiKey).emails.send({
      from: getResendFromForProfileMail(),
      to: [process.env.LEAD_TO_EMAIL?.trim() || "zeichendesuniversums.info@gmail.com"],
      ...buildSaleNotice(sale, all),
    });
    if (result.error) console.error("[sale-notice] Resend:", result.error.message);
  } catch (e) {
    console.error("[sale-notice]", sessionId, e);
  }
}
