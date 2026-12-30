import type { PosterOrder } from "@/lib/poster/order";
import { posterDownloadUrl } from "@/lib/poster/order";
import { gelatoProductUid } from "@/lib/poster/versions";

const LINE_MAX = 35;

/** Teilt lange Zeilen am letzten Leerzeichen oder Bindestrich, damit nichts von der Adresse verloren geht. */
function addressLines(line1: string, line2: string): { addressLine1: string; addressLine2?: string } {
  if (line1.length <= LINE_MAX) return { addressLine1: line1, ...(line2 ? { addressLine2: line2 } : {}) };
  const space = line1.lastIndexOf(" ", LINE_MAX);
  const at = space > 0 ? space : line1.lastIndexOf("-", LINE_MAX - 1) + 1 || LINE_MAX;
  return { addressLine1: line1.slice(0, at).trim(), addressLine2: [line1.slice(at).trim(), line2].filter(Boolean).join(", ") };
}

/**
 * Gibt ein bezahltes Poster an die Druckerei. Ohne GELATO_ORDER_TYPE=order entsteht
 * dort nur ein Entwurf, den wir von Hand freigeben: so wird nichts versehentlich gedruckt.
 */
export async function createGelatoOrder(params: {
  sessionId: string;
  order: PosterOrder;
}): Promise<{ ok: true; id: string } | { ok: false; message: string }> {
  const { sessionId, order } = params;
  const apiKey = process.env.GELATO_API_KEY?.trim();
  if (!apiKey) return { ok: false, message: "GELATO_API_KEY fehlt." };
  if (order.version === "datei") return { ok: false, message: "Kein gedrucktes Poster." };
  const { shipping, customerEmail } = order;
  if (!shipping || !customerEmail) return { ok: false, message: "Lieferadresse fehlt." };
  const fileUrl = posterDownloadUrl(sessionId, true);
  if (!fileUrl) return { ok: false, message: "Druckdatei nicht erzeugbar." };

  const names = shipping.name.trim().split(/\s+/);
  const lastName = names.length > 1 ? names.pop()! : names[0]!;
  const base = process.env.GELATO_API_URL?.trim() || "https://order.gelatoapis.com";
  try {
    const res = await fetch(`${base}/v4/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-API-KEY": apiKey },
      body: JSON.stringify({
        orderType: process.env.GELATO_ORDER_TYPE?.trim() === "order" ? "order" : "draft",
        orderReferenceId: sessionId,
        customerReferenceId: sessionId,
        currency: "EUR",
        items: [
          {
            itemReferenceId: "poster",
            productUid: gelatoProductUid(order.version, order.frame),
            files: [{ type: "default", url: fileUrl }],
            quantity: 1,
          },
        ],
        shippingAddress: {
          firstName: names.join(" ") || lastName,
          lastName,
          ...addressLines(shipping.line1, shipping.line2),
          city: shipping.city,
          postCode: shipping.postalCode,
          country: shipping.country,
          email: customerEmail,
        },
      }),
    });
    const data = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!res.ok || !data.id) return { ok: false, message: `Gelato ${res.status}: ${data.message ?? "keine Bestellnummer"}` };
    return { ok: true, id: data.id };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Gelato nicht erreichbar." };
  }
}
