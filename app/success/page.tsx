import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { AccessBrandHeader } from "@/components/AccessBrandHeader";
import { AsyncCheckoutPaymentPoller } from "@/components/AsyncCheckoutPaymentPoller";
import { CompatibilityAccessLinksCard } from "@/components/CompatibilityAccessLinksCard";
import { ProfileAccessLinkCard } from "@/components/ProfileAccessLinkCard";
import { StripeCompatibilityEmailOnce } from "@/components/StripeCompatibilityEmailOnce";
import { BookEmailButton } from "@/components/BookEmailButton";
import { StripeProfileEmailOnce } from "@/components/StripeProfileEmailOnce";
import { ResultMailCard } from "@/components/ResultMailCard";
import { StripSuccessEmailQuery } from "@/components/StripSuccessEmailQuery";
import { buildCompatibilityAccessLinks } from "@/lib/compatibility-access-links";
import {
  getProductById,
  PRODUCT_ID_ASTRO_VOLLPROFIL,
  PRODUCT_ID_COMPAT_PAARANALYSE,
  PRODUCT_ID_BOOK_BALANCE,
  PRODUCT_ID_BOOK_BALANCE_CALL,
  PRODUCT_ID_READING_PROFILE_30,
} from "@/lib/cms";
import {
  isValidProfileEmail,
  sendCompatibilityAccessEmail,
  sendProfileAccessEmail,
} from "@/lib/email-profile-access";
import {
  createProfileAccessToken,
  decodeAstroSuccessPack,
} from "@/lib/profile-access-token";
import {
  resolveCompatibilityAccessForSuccess,
  resolveProfileAccessForSuccess,
} from "@/lib/profile-access-policy";
import { LEGAL_PROVIDER } from "@/lib/legal";
import { buildProfileAccessWithUnlockUrl } from "@/lib/profile-unlock-url";
import { getSiteUrl } from "@/lib/site";
import {
  buildBookDownloadUrl,
  createBookAccessToken,
} from "@/lib/book-access-token";
import { bookFileExists } from "@/lib/book-file";
import { signBookById } from "@/lib/sign-books";
import {
  asyncPaymentPendingForProduct,
  getPaidBookCheckoutSessionInfo,
} from "@/lib/stripe-checkout-session";
import { btnPrimary, btnSecondary } from "@/lib/ui";

export const runtime = "nodejs";

export const metadata: Metadata = {
  title: "Kauf erfolgreich",
  description: "Dein persönlicher Zugangslink.",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false, noimageindex: true },
  },
};

function AdsPurchaseConversionScript({
  sendTo,
  value,
  transactionId,
}: {
  sendTo: string;
  value: number;
  transactionId: string;
}) {
  return (
    <Script id={`zd-ads-purchase-${transactionId}`} strategy="afterInteractive">
      {`
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('event', 'conversion', {
  send_to: '${sendTo}',
  value: ${value.toFixed(2)},
  currency: 'EUR',
  transaction_id: '${transactionId}'
});
`}
    </Script>
  );
}

function sanitizeStripeCustomerEmail(email?: string | null): string | null {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;
  // Stripe can provide placeholder emails in some checkout/payment-method flows.
  if (/^generated_email_[^@]*@example\.com$/.test(normalized)) return null;
  if (!isValidProfileEmail(normalized)) return null;
  return normalized;
}

export default async function SuccessPage({
  searchParams,
}: {
  searchParams?: Promise<{
    productId?: string;
    session_id?: string;
    email?: string;
    ap?: string;
    apa?: string;
    apb?: string;
    wd?: string;
  }>;
}) {
  const sp = await searchParams;
  const productId =
    sp?.productId && typeof sp.productId === "string" ? sp.productId : "";
  const sessionId =
    sp?.session_id && typeof sp.session_id === "string"
      ? sp.session_id
      : undefined;
  const rawQueryEmail =
    sp?.email && typeof sp.email === "string" ? sp.email.trim() : "";
  const apParam = sp?.ap && typeof sp.ap === "string" ? sp.ap.trim() : "";
  const apaParam =
    sp?.apa && typeof sp.apa === "string" ? sp.apa.trim() : "";
  const apbParam =
    sp?.apb && typeof sp.apb === "string" ? sp.apb.trim() : "";

  const isProfileProduct = productId === PRODUCT_ID_ASTRO_VOLLPROFIL;
  const isCompatProduct = productId === PRODUCT_ID_COMPAT_PAARANALYSE;
  const isReadingProduct = productId === PRODUCT_ID_READING_PROFILE_30;
  const isBookCallProduct = productId === PRODUCT_ID_BOOK_BALANCE_CALL;
  const isBookOnlyProduct =
    productId === PRODUCT_ID_BOOK_BALANCE || signBookById(productId) !== null;
  const readingCalendlyUrl =
    "https://calendly.com/zeichendesuniversums-info/meeting";
  const withdrawalConsentStub = sp?.wd === "1" && !sessionId;
  const product = getProductById(productId);
  const adsSendToRaw =
    process.env.NEXT_PUBLIC_GOOGLE_ADS_PURCHASE_SEND_TO?.trim() || "";
  const adsSendTo = /^AW-\d+\/[A-Za-z0-9_-]+$/i.test(adsSendToRaw)
    ? adsSendToRaw
    : null;
  const conversionValue = typeof product?.price === "number" ? product.price : null;
  const canTrackAdsPurchase = Boolean(
    adsSendTo && conversionValue !== null && sessionId,
  );

  const { mayIssue, stripeCustomerEmail, birthPayload } =
    await resolveProfileAccessForSuccess(isProfileProduct, sessionId);
  const safeStripeCustomerEmail = sanitizeStripeCustomerEmail(stripeCustomerEmail);

  const birthFromNoStripe =
    isProfileProduct && apParam ? decodeAstroSuccessPack(apParam) : null;
  const birthForToken = birthPayload ?? birthFromNoStripe ?? undefined;

  const token = mayIssue
    ? createProfileAccessToken(null, birthForToken)
    : null;
  const profileAccessUrl =
    token !== null ? buildProfileAccessWithUnlockUrl(getSiteUrl(), token) : null;

  const compatResolved = await resolveCompatibilityAccessForSuccess(
    isCompatProduct,
    sessionId,
  );
  const birthAFromPack =
    isCompatProduct && apaParam ? decodeAstroSuccessPack(apaParam) : null;
  const birthBFromPack =
    isCompatProduct && apbParam ? decodeAstroSuccessPack(apbParam) : null;
  const birthA =
    compatResolved.birthA ?? birthAFromPack ?? undefined;
  const birthB =
    compatResolved.birthB ?? birthBFromPack ?? undefined;
  const compatMayIssue = compatResolved.mayIssue && birthA && birthB;
  const compatLinks =
    compatMayIssue && birthA && birthB
      ? buildCompatibilityAccessLinks(getSiteUrl(), birthA, birthB)
      : null;

  const queryEmailRecipient =
    rawQueryEmail && isValidProfileEmail(rawQueryEmail) ? rawQueryEmail : null;

  let queryEmailNotice: "sent" | "failed" | null = null;
  if (isProfileProduct && profileAccessUrl && queryEmailRecipient) {
    const r = await sendProfileAccessEmail({
      to: queryEmailRecipient,
      profileUrl: profileAccessUrl,
    });
    queryEmailNotice = r.ok ? "sent" : "failed";
  }

  if (
    isCompatProduct &&
    compatLinks &&
    queryEmailRecipient
  ) {
    const r = await sendCompatibilityAccessEmail({
      to: queryEmailRecipient,
      compatibilityUrl: compatLinks.pairLink,
      profileUrlA: compatLinks.profileLinkA,
      profileUrlB: compatLinks.profileLinkB,
    });
    queryEmailNotice = r.ok ? "sent" : "failed";
  }

  if (isProfileProduct && profileAccessUrl) {
    const showStripeClientMail =
      Boolean(sessionId) &&
      Boolean(safeStripeCustomerEmail) &&
      !queryEmailRecipient;

    return (
      <>
        <AccessBrandHeader />
        <main className="mx-auto w-full max-w-4xl px-4 py-8">
          <div className="mx-auto max-w-2xl">
            {showStripeClientMail ? (
              <StripeProfileEmailOnce sessionId={sessionId!} />
            ) : null}
            {rawQueryEmail || apParam ? <StripSuccessEmailQuery /> : null}
            <ProfileAccessLinkCard
              profileUrl={profileAccessUrl}
              defaultEmail={safeStripeCustomerEmail}
              queryEmailNotice={queryEmailNotice}
            />
            {canTrackAdsPurchase ? (
              <AdsPurchaseConversionScript
                sendTo={adsSendTo!}
                value={conversionValue!}
                transactionId={sessionId!}
              />
            ) : null}
          </div>
        </main>
      </>
    );
  }

  if (isCompatProduct && compatLinks) {
    const showStripeCompatMail =
      Boolean(sessionId) &&
      Boolean(compatResolved.stripeCustomerEmail) &&
      !queryEmailRecipient;

    return (
      <>
        <AccessBrandHeader />
        <main className="mx-auto w-full max-w-4xl px-4 py-8">
          <div className="mx-auto max-w-2xl space-y-6">
            {showStripeCompatMail ? (
              <StripeCompatibilityEmailOnce sessionId={sessionId!} />
            ) : null}
            {rawQueryEmail || apaParam || apbParam ? (
              <StripSuccessEmailQuery />
            ) : null}
            <CompatibilityAccessLinksCard
              pairLink={compatLinks.pairLink}
              profileLinkA={compatLinks.profileLinkA}
              profileLinkB={compatLinks.profileLinkB}
            />
            {queryEmailNotice === "sent" || queryEmailNotice === "failed" ? (
              <p className="text-center text-sm text-black/60 dark:text-white/60">
                {queryEmailNotice === "sent"
                  ? "Die Links wurden an die angegebene E-Mail gesendet."
                  : "E-Mail konnte nicht gesendet werden – bitte Links manuell kopieren."}
              </p>
            ) : null}
            {canTrackAdsPurchase ? (
              <AdsPurchaseConversionScript
                sendTo={adsSendTo!}
                value={conversionValue!}
                transactionId={sessionId!}
              />
            ) : null}
          </div>
        </main>
      </>
    );
  }

  if (isReadingProduct) {
    return (
      <>
        <AccessBrandHeader />
        <main className="mx-auto w-full max-w-4xl px-4 py-8">
          <div className="mx-auto max-w-2xl space-y-6">
            <section className="rounded-3xl border border-gold-ink/20 bg-gold/10 p-6 sm:p-8 dark:border-violet-400/30 dark:bg-violet-500/10">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-sm font-medium text-violet-800 dark:border-violet-300/35 dark:bg-violet-400/15 dark:text-violet-200">
                <span aria-hidden="true">✓</span>
                Bezahlt
              </div>
              <h1 className="text-2xl font-semibold tracking-tight">Danke für deine Buchung</h1>
              <p className="mt-2 text-sm text-black/70 dark:text-white/70">
                {product ? `${product.name} wurde erfolgreich bezahlt.` : "Dein Reading wurde erfolgreich bezahlt."}
              </p>
              <p className="mt-3 text-sm text-black/70 dark:text-white/70">
                Bitte schicke bei Calendly kurz deinen persönlichen Astroprofil-Link mit und erwähne in 1-2 Sätzen,
                was aktuell deine größten Herausforderungen im Leben sind.
              </p>
              <a
                href={readingCalendlyUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-gold px-5 text-sm font-semibold text-night hover:bg-gold-bright"
              >
                Termin in Calendly buchen
              </a>
              {canTrackAdsPurchase ? (
                <AdsPurchaseConversionScript
                  sendTo={adsSendTo!}
                  value={conversionValue!}
                  transactionId={sessionId!}
                />
              ) : null}
            </section>
          </div>
        </main>
      </>
    );
  }

  if (isBookOnlyProduct || isBookCallProduct) {
    const pollAsync =
      typeof sessionId === "string" &&
      sessionId.trim() !== "" &&
      (await asyncPaymentPendingForProduct(sessionId, productId));
    const bookPaid =
      typeof sessionId === "string" && sessionId.trim() !== ""
        ? await getPaidBookCheckoutSessionInfo(sessionId)
        : {
            ok: false,
            customerEmail: null,
            productId: null,
            includeCall: false,
            digitalWithdrawalConsent: false,
          };
    const bookToken =
      bookPaid.ok && sessionId ? createBookAccessToken(sessionId) : null;
    const bookDownloadUrl =
      bookToken ? buildBookDownloadUrl(getSiteUrl(), bookToken) : null;
    const bookReady = await bookFileExists(bookPaid.productId ?? productId);
    const canEmail =
      Boolean(sessionId) && bookPaid.ok && Boolean(bookPaid.customerEmail);

    return (
      <>
        <AccessBrandHeader />
        <main className="mx-auto w-full max-w-4xl px-4 py-8">
          <div className="mx-auto max-w-xl space-y-6">
            <section className="rounded-3xl border border-gold-ink/20 bg-gold/10 p-6 sm:p-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-sm font-medium text-violet-800">
                <span aria-hidden="true">✓</span>
                {pollAsync ? "Zahlung wird bestätigt …" : "Bezahlt"}
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
                Hier ist dein Buch
              </h1>
              <p className="mt-2 text-sm text-black/70">
                {pollAsync
                  ? "Bei SEPA oder ähnlichen Methoden bestätigt Stripe die Zahlung oft erst kurz nach der Rückkehr. Danach kannst du das PDF hier laden."
                  : isBookCallProduct
                    ? "Buch + Perspektivenwechsel ist bezahlt. Speichere das PDF jetzt – den Call buchst du direkt darunter."
                    : bookReady
                      ? "Danke. Tippe auf den Knopf und lies los."
                      : "Danke für deinen Kauf."}
              </p>
              {!bookReady && !pollAsync ? (
                <p className="mt-4 text-sm text-black/60">
                  Deine Zahlung ist da, das Buch lässt sich gerade aber nicht
                  laden. Schreib uns kurz an{" "}
                  <a
                    href="mailto:zeichendesuniversums.info@gmail.com"
                    className="underline underline-offset-4"
                  >
                    zeichendesuniversums.info@gmail.com
                  </a>
                  , dann schicken wir es dir direkt.
                </p>
              ) : null}
              <div className="mt-6 flex flex-col gap-3">
                {bookDownloadUrl && bookReady ? (
                  <a
                    href={bookDownloadUrl}
                    download
                    className={`${btnPrimary} w-full`}
                  >
                    Buch herunterladen
                  </a>
                ) : null}
                {canEmail && bookReady ? (
                  <BookEmailButton
                    sessionId={sessionId!}
                    className={`${btnSecondary} w-full`}
                  />
                ) : null}
                {isBookCallProduct ? (
                  <a
                    href={readingCalendlyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={`${btnSecondary} w-full`}
                  >
                    Termin für den Call wählen
                  </a>
                ) : null}
              </div>
              {bookPaid.digitalWithdrawalConsent || withdrawalConsentStub ? (
                <p className="mt-4 text-sm leading-6 text-black/70">
                  Du hast zugestimmt, dass wir den digitalen Inhalt sofort
                  bereitstellen, und zur Kenntnis genommen, dass dein
                  Widerrufsrecht für diesen digitalen Inhalt damit erlischt.
                  {isBookCallProduct
                    ? " Für den persönlichen Call gilt diese Zustimmung nicht als Erlöschen des Widerrufsrechts."
                    : ""}
                </p>
              ) : null}
              {canEmail && bookReady ? (
                <>
                  <StripeProfileEmailOnce sessionId={sessionId!} />
                  <p className="mt-4 text-base leading-7 text-black/75">
                    Wir schicken dir das Buch auch an {bookPaid.customerEmail}.
                    Schau bitte auch im Spam-Ordner nach.
                  </p>
                </>
              ) : null}
              {bookDownloadUrl && bookReady ? (
                <p className="mt-4 text-sm text-black/65">
                  Falls der Download nicht startet, tippe mit gedrückter Taste
                  auf den Button oder öffne den Link im Browser.
                </p>
              ) : null}
              {pollAsync && sessionId ? (
                <AsyncCheckoutPaymentPoller
                  sessionId={sessionId}
                  productId={productId}
                />
              ) : null}
              {canTrackAdsPurchase ? (
                <AdsPurchaseConversionScript
                  sendTo={adsSendTo!}
                  value={conversionValue!}
                  transactionId={sessionId!}
                />
              ) : null}
            </section>
            {bookPaid.ok ? (
              <ResultMailCard
                endpoint="/api/email/newsletter"
                title="Magst du in Verbindung bleiben?"
                buttonLabel="Kostenlos eintragen"
                isNewsletter
              >
                Ich schreibe dir, wenn es etwas Neues zu deinem Sternzeichen gibt.
                Kostenlos und jederzeit abbestellbar.
              </ResultMailCard>
            ) : null}
          </div>
        </main>
      </>
    );
  }

  if (isProfileProduct && !profileAccessUrl) {
    const pollAsync =
      typeof sessionId === "string" &&
      sessionId.trim() !== "" &&
      (await asyncPaymentPendingForProduct(sessionId, PRODUCT_ID_ASTRO_VOLLPROFIL));

    return (
      <>
        <AccessBrandHeader />
        <main className="mx-auto w-full max-w-4xl px-4 py-8">
          <div className="mx-auto max-w-2xl rounded-3xl border border-black/10 bg-white/60 p-6 text-sm text-black/75 dark:border-white/10 dark:bg-white/5 dark:text-white/75">
            <p className="font-medium text-black dark:text-white">
              {pollAsync ? "Zahlung wird bestätigt …" : "Persönlicher Link nicht verfügbar"}
            </p>
            <p className="mt-2">
              {pollAsync
                ? "Bei Bancontact, SEPA oder ähnlichen Methoden bestätigt Stripe die Zahlung oft erst wenige Sekunden nach der Rückkehr – der Link erscheint gleich automatisch."
                : "Der Zugangslink konnte nicht erstellt werden. Typische Ursachen: "}
              {!pollAsync ? (
                <>
                  <code className="rounded bg-black/5 px-1 py-0.5 text-sm dark:bg-white/10">
                    STRIPE_SECRET_KEY
                  </code>{" "}
                  fehlt auf dem Server, oder diese Seite wurde ohne gültige Stripe-Session
                  geöffnet (immer über den Abschluss im Checkout mit dem Link zurückkehren).
                  Bitte den Support kontaktieren oder es später erneut versuchen.
                </>
              ) : null}
            </p>
            {pollAsync && sessionId ? (
              <AsyncCheckoutPaymentPoller
                sessionId={sessionId!}
                productId={PRODUCT_ID_ASTRO_VOLLPROFIL}
              />
            ) : null}
          </div>
        </main>
      </>
    );
  }

  if (isCompatProduct && !compatLinks) {
    const hasSession = Boolean(sessionId?.trim());
    const pollAsync =
      typeof sessionId === "string" &&
      sessionId.trim() !== "" &&
      (await asyncPaymentPendingForProduct(sessionId, PRODUCT_ID_COMPAT_PAARANALYSE));

    return (
      <>
        <AccessBrandHeader />
        <main className="mx-auto w-full max-w-4xl px-4 py-8">
          <div className="mx-auto max-w-2xl rounded-3xl border border-black/10 bg-white/60 p-6 text-sm text-black/75 dark:border-white/10 dark:bg-white/5 dark:text-white/75">
            <p className="font-medium text-black dark:text-white">
              {pollAsync ? "Zahlung wird bestätigt …" : "Paaranalyse-Links nicht verfügbar"}
            </p>
            <p className="mt-2">
              {pollAsync ? (
                "Bei Bancontact, SEPA oder ähnlichen Methoden bestätigt Stripe die Zahlung oft erst kurz nach der Rückkehr – die Links erscheinen gleich automatisch."
              ) : (
                <>
                  Die Zugangslinks konnten nicht erstellt werden. Häufige Ursachen:{" "}
                  <code className="rounded bg-black/5 px-1 py-0.5 text-sm dark:bg-white/10">
                    STRIPE_SECRET_KEY
                  </code>{" "}
                  fehlt auf Vercel (Production) oder passt nicht zur Stripe-Umgebung (Test- vs.
                  Live-Key), die Success-URL enthält keine{" "}
                  <code className="rounded bg-black/5 px-1 py-0.5 text-sm dark:bg-white/10">
                    session_id
                  </code>{" "}
                  {!hasSession ? (
                    <span className="font-medium text-amber-800 dark:text-amber-200">
                      (aktuell fehlt sie in der Adresszeile)
                    </span>
                  ) : null}
                  , oder die Zahlung ist noch nicht als „bezahlt“ verbucht. Bitte Support
                  kontaktieren, wenn das weiterhin auftritt.
                </>
              )}
            </p>
            {pollAsync && sessionId ? (
              <AsyncCheckoutPaymentPoller
                sessionId={sessionId!}
                productId={PRODUCT_ID_COMPAT_PAARANALYSE}
              />
            ) : null}
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AccessBrandHeader />
      <main className="mx-auto w-full max-w-4xl px-4 py-8">
        <div className="mx-auto max-w-2xl rounded-3xl border border-black/10 bg-white/60 p-6 sm:p-8 dark:border-white/10 dark:bg-white/5">
          <h1 className="text-2xl font-semibold tracking-tight">Danke für deinen Kauf</h1>
          <p className="mt-3 text-sm text-black/70 dark:text-white/70">
            {product
              ? `Deine Bestellung „${product.name}“ ist eingegangen.`
              : "Deine Bestellung ist eingegangen."}
          </p>
          <p className="mt-3 text-sm text-black/70 dark:text-white/70">
            Du bekommst alle Zugangsdaten und nächsten Schritte per E‑Mail an die
            Adresse, die du beim Bezahlen angegeben hast. Falls innerhalb von
            15 Minuten nichts ankommt, schreib uns kurz – wir klären das sofort.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href={`mailto:${LEGAL_PROVIDER.email}?subject=${encodeURIComponent(
                product ? `Bestellung: ${product.name}` : "Bestellung",
              )}`}
              className={`${btnPrimary} w-full sm:w-auto`}
            >
              Support kontaktieren
            </a>
            <Link href="/tools" className={`${btnSecondary} w-full sm:w-auto`}>
              Zu den Rechnern
            </Link>
          </div>
          {canTrackAdsPurchase ? (
            <AdsPurchaseConversionScript
              sendTo={adsSendTo!}
              value={conversionValue!}
              transactionId={sessionId!}
            />
          ) : null}
        </div>
      </main>
    </>
  );
}
