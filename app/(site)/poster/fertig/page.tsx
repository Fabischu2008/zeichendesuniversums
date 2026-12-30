import type { Metadata } from "next";
import Link from "next/link";
import { AsyncCheckoutPaymentPoller } from "@/components/AsyncCheckoutPaymentPoller";
import { StripeProfileEmailOnce } from "@/components/StripeProfileEmailOnce";
import { LEGAL_PROVIDER } from "@/lib/legal";
import { getPaidPosterOrder, posterDownloadUrl, posterTitle } from "@/lib/poster/order";
import { PHOTO_KEEP_DAYS, PRODUCT_ID_COUPLE_POSTER, PRODUCT_ID_POSTER } from "@/lib/poster/product";
import { DELIVERY_TIME, posterProductName } from "@/lib/poster/versions";
import { asyncPaymentPendingForProduct } from "@/lib/stripe-checkout-session";
import { btnPrimary, nightCard } from "@/lib/ui";

export const runtime = "nodejs";
export const metadata: Metadata = { title: "Dein Poster", robots: { index: false, follow: false } };

export default async function PosterReadyPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string | string[] }>;
}) {
  const raw = (await searchParams).session_id;
  const sessionId = typeof raw === "string" ? raw.trim() : "";
  const order = sessionId ? await getPaidPosterOrder(sessionId) : null;
  const url = order ? posterDownloadUrl(sessionId) : null;
  let pending: string | null = null;
  if (!order && sessionId) {
    for (const id of [PRODUCT_ID_POSTER, PRODUCT_ID_COUPLE_POSTER]) {
      if (await asyncPaymentPendingForProduct(sessionId, id)) pending = id;
    }
  }

  return (
    <div className="mx-auto w-full max-w-xl">
      <section className={nightCard}>
        {order && order.version !== "datei" ? (
          <>
            <h1 className="text-balance text-3xl font-semibold tracking-tight">Danke! Dein Poster wird jetzt gedruckt</h1>
            <p className="mt-3 text-base leading-7 text-white/85">
              {posterProductName(order.kind, order.version, order.frame)}, 30 × 40 cm. Lieferzeit: {DELIVERY_TIME}.
            </p>
            {order.shipping ? (
              <p className="mt-4 text-base leading-7 text-white/85">
                Es kommt zu:
                <br />
                <strong>{order.shipping.name}</strong>
                <br />
                {[order.shipping.line1, order.shipping.line2].filter(Boolean).join(", ")}
                <br />
                {order.shipping.postalCode} {order.shipping.city}
              </p>
            ) : null}
            {order.customerEmail ? (
              <>
                <StripeProfileEmailOnce sessionId={sessionId} />
                <p className="mt-4 text-base leading-7 text-white/85">
                  Die Bestätigung schicken wir an <strong className="break-all">{order.customerEmail}</strong>.
                </p>
              </>
            ) : null}
          </>
        ) : order && url ? (
          <>
            <h1 className="text-balance text-3xl font-semibold tracking-tight">
              {`${posterTitle(order)} ist fertig`}
            </h1>
            <p className="mt-3 text-base leading-7 text-white/85">Danke für deinen Kauf. Lade dein Poster jetzt herunter.</p>
            <a href={url} download className={`${btnPrimary} mt-6 h-14 w-full text-lg!`}>
              Poster herunterladen
            </a>
            <p className="mt-6 text-base leading-7 text-white/85">
              Es ist 30 × 40 cm groß und passt in Standardrahmen. Jeder Fotoladen oder Copyshop kann es drucken. Auf deinem Drucker zu Hause passt es etwas kleiner auf A4.
            </p>
            {order.kind === "paar" && order.photo ? (
              <p className="mt-4 text-base leading-7 text-white/85">
                Euer Foto löschen wir nach {PHOTO_KEEP_DAYS} Tagen automatisch. Speicher dein Poster deshalb gleich ab.
              </p>
            ) : null}
            {order.customerEmail ? (
              <>
                <StripeProfileEmailOnce sessionId={sessionId} />
                <p className="mt-4 text-base leading-7 text-white/85">
                  Wir schicken es dir auch an <strong className="break-all">{order.customerEmail}</strong>. Schau bitte auch im
                  Spam-Ordner nach.
                </p>
              </>
            ) : null}
            <p className="mt-4 text-sm leading-6 text-white/70">
              Du hast zugestimmt, dass wir den digitalen Inhalt sofort bereitstellen, und zur Kenntnis genommen, dass dein
              Widerrufsrecht für diesen digitalen Inhalt damit erlischt.
            </p>
          </>
        ) : pending ? (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Deine Zahlung wird bestätigt</h1>
            <div className="mt-4 rounded-2xl bg-white p-4 text-black">
              <AsyncCheckoutPaymentPoller sessionId={sessionId} productId={pending} />
            </div>
          </>
        ) : (
          <>
            <h1 className="text-3xl font-semibold tracking-tight">Hier fehlt noch etwas</h1>
            <p className="mt-3 text-base leading-7 text-white/85">
              Zu dieser Seite gibt es keine bestätigte Zahlung. Du hast bezahlt? Dann schreib bitte an{" "}
              <a href={`mailto:${LEGAL_PROVIDER.email}`} className="break-all text-gold underline underline-offset-4">
                {LEGAL_PROVIDER.email}
              </a>
              .
            </p>
            <Link href="/poster" className={`${btnPrimary} mt-6 w-full`}>
              Zum Poster
            </Link>
          </>
        )}
      </section>
    </div>
  );
}
