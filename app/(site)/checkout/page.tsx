import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  DIGITAL_WITHDRAWAL_CONSENT_TEXT,
  productNeedsDigitalWithdrawalConsent,
} from "@/lib/digital-withdrawal-consent";
import { getProductById, PRODUCT_ID_BOOK_BALANCE_CALL, PRODUCT_ID_COACHING_EINFLUSS } from "@/lib/cms";
import { bookBalanceFileExists } from "@/lib/book-file";
import { discontinuedOfferMessage } from "@/lib/discontinued-offers";
import { startBookCheckout } from "@/lib/stripe/start-book-checkout";
import { createCheckoutSessionForProduct } from "@/lib/stripe/create-checkout-session";
import { btnPrimary } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Checkout",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

function formatEUR(amount: number) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams?: Promise<{ productId?: string; fehler?: string }>;
}) {
  const sp = await searchParams;
  const productId =
    sp?.productId && typeof sp.productId === "string" ? sp.productId : "";
  const fehler = sp?.fehler === "zustimmung" || sp?.fehler === "checkout" ? sp.fehler : "";

  if (!productId) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-black/5 bg-white/60 p-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Checkout</h1>
        <p className="text-sm text-black/70">Kein Produkt angegeben.</p>
        <Link href="/buch" className={btnPrimary}>
          Zum Buch
        </Link>
      </div>
    );
  }

  const withdrawn = discontinuedOfferMessage(productId);
  const product = withdrawn ? undefined : getProductById(productId);
  if (withdrawn || !product || product.id === PRODUCT_ID_COACHING_EINFLUSS) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-amber-500/25 bg-amber-500/10 p-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Checkout nicht verfügbar
        </h1>
        <p className="text-sm text-black/80">
          {withdrawn || product
            ? "Dieses Angebot wird nicht mehr verkauft."
            : "Unbekanntes Produkt."}
        </p>
        <Link
          href="/"
          className="inline-flex h-12 items-center justify-center rounded-full border border-black/15 bg-white px-6 text-sm font-medium hover:bg-black/5"
        >
          Zur Startseite
        </Link>
      </div>
    );
  }

  if (productNeedsDigitalWithdrawalConsent(product.id)) {
    if (!(await bookBalanceFileExists())) {
      return (
        <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-gold-ink/20 bg-gold/10 p-8 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">
            Das Buch ist gleich wieder da
          </h1>
          <p className="text-sm leading-6 text-black/80">
            Gerade kannst du es nicht bestellen. Schau bitte später noch einmal
            vorbei. Dein Wort für 2027 bekommst du schon jetzt kostenlos.
          </p>
          <Link href="/2027" className={btnPrimary}>
            Mein Wort für 2027 ansehen
          </Link>
        </div>
      );
    }
    const isCall = product.id === PRODUCT_ID_BOOK_BALANCE_CALL;
    return (
      <div className="mx-auto max-w-xl">
        <form
          action={startBookCheckout}
          className="space-y-6 rounded-3xl border border-black/5 bg-white/60 p-6 sm:p-8"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-ink">
              Checkout
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
              {product.name}
            </h1>
            <p className="mt-3 text-sm leading-6 text-black/70">{product.description}</p>
            <p className="mt-4 text-2xl font-semibold text-violet-800">
              {formatEUR(product.price)}
            </p>
            <p className="mt-1 text-xs text-black/60">
              Endpreis. Als Kleinunternehmer im Sinne von § 19 UStG wird keine
              Umsatzsteuer ausgewiesen.
            </p>
          </div>

          <label className="flex items-start gap-3 rounded-2xl border border-black/10 bg-white p-4 text-sm leading-6 text-black/80">
            <input
              type="checkbox"
              name="withdrawalConsent"
              value="yes"
              required
              className="mt-1 h-4 w-4 shrink-0 accent-violet-700"
            />
            <span>{DIGITAL_WITHDRAWAL_CONSENT_TEXT}</span>
          </label>
          {isCall ? (
            <p className="text-sm leading-6 text-black/70">
              Diese Zustimmung gilt für das digitale Buch. Für den persönlichen
              Call behauptet sie kein Erlöschen des Widerrufsrechts.
            </p>
          ) : null}
          {fehler === "zustimmung" ? (
            <p className="text-sm text-red-700">
              Bitte die Zustimmung ankreuzen, bevor die Zahlung startet.
            </p>
          ) : null}
          {fehler === "checkout" ? (
            <p className="text-sm text-red-700">
              Der Checkout konnte nicht gestartet werden. Bitte versuche es erneut.
            </p>
          ) : null}

          <input type="hidden" name="productId" value={product.id} />
          <button type="submit" className={`${btnPrimary} w-full`}>
            Weiter zur Zahlung
          </button>
          <p className="text-xs leading-5 text-black/65">
            Es gelten die <Link href="/agb" className="underline underline-offset-4">AGB</Link>.
            Einzelheiten zum Widerruf stehen in der{" "}
            <Link href="/widerruf" className="underline underline-offset-4">
              Widerrufsbelehrung
            </Link>
            .
          </p>
        </form>
      </div>
    );
  }

  const result = await createCheckoutSessionForProduct(productId);
  if ("error" in result) {
    return (
      <div className="mx-auto max-w-xl space-y-4 rounded-3xl border border-amber-500/25 bg-amber-500/10 p-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">
          Checkout nicht verfügbar
        </h1>
        <p className="text-sm text-black/80">{result.error}</p>
        <Link
          href="/buch"
          className="inline-flex h-12 items-center justify-center rounded-full border border-black/15 bg-white px-6 text-sm font-medium hover:bg-black/5"
        >
          Zum Buch
        </Link>
      </div>
    );
  }

  redirect(result.url);
}
