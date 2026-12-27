"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";
import { Hero } from "@/components/Hero";
import type { ZodiacSign } from "@/lib/astro/signs";
import { LEGAL_PROVIDER } from "@/lib/legal";
import {
  BOOK_CHECKOUT_HREF,
  BOOK_PREVIEWS,
  BOOK_PRICE,
  CALL_CHECKOUT_HREF,
  CALL_PRICE,
  SALES_FAQS,
  SALES_SIGNS,
  SIGN_OPPOSITE,
} from "@/lib/sales-book";
import {
  btnPrimary,
  btnSecondary,
  card,
  choiceButton,
  eyebrow,
  inlineLink,
  sectionCard,
} from "@/lib/ui";
import { signFromSlug } from "@/lib/year-2027";

function eur(n: number) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

/** Liest `?zeichen=loewe`, damit Links von den 2027-Seiten das Zeichen mitbringen. */
function SalesLandingFromUrl() {
  const sign = signFromSlug(useSearchParams().get("zeichen"));
  return <SalesLandingContent initialSign={sign} />;
}

export function SalesLanding() {
  return (
    <Suspense fallback={<SalesLandingContent initialSign={null} />}>
      <SalesLandingFromUrl />
    </Suspense>
  );
}

function SalesLandingContent({ initialSign }: { initialSign: ZodiacSign | null }) {
  const [sign, setSign] = useState<ZodiacSign | null>(initialSign);
  const [preview, setPreview] = useState<(typeof BOOK_PREVIEWS)[number] | null>(
    null,
  );
  const opposite = sign ? SIGN_OPPOSITE[sign] : null;
  const bookCta = useMemo(
    () => (sign ? `Buch für ${sign} sichern` : "Das Buch sichern"),
    [sign],
  );

  return (
    <div className="flex flex-col gap-10 sm:gap-14">
      <Hero
        headline={
          initialSign
            ? `${initialSign}, das ist dein Buch für 2027`
            : "Dein Sternzeichen. Dein Jahr 2027. Dein Buch."
        }
        subline="Verstehe, wie dein Zeichen tickt, was dein Gegenpol dir zeigt und welche Tage 2027 für dich zählen. Mit allen Neu- und Vollmonden, Übungen für den Alltag und zwölf Monatsseiten."
        primaryCta={{ label: `Zum Buch · ${eur(BOOK_PRICE)}`, href: "#angebot" }}
        secondaryCta={{ label: "Einen Blick hineinwerfen", href: "#blick" }}
        imageSrc="/images/hero-cosmic-eye.png"
        imageAlt="Kosmischer Hintergrund"
        note={`76 Seiten, digital direkt nach der Zahlung · kein gedrucktes Buch · auch mit persönlichem Call für ${eur(CALL_PRICE)}`}
      />

      <section id="zeichen" className={sectionCard}>
        <p className={eyebrow}>Für welches Zeichen?</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Für alle zwölf. Und ihre Gegenpole.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/70 sm:text-base">
          Du brauchst nur dein Geburtsdatum. Ein Exemplar beschreibt alle zwölf
          Zeichen. Tippe auf deins und sieh, was für dich drinsteckt.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {SALES_SIGNS.map((item) => {
            const active = sign === item.sign;
            const isOpp = opposite === item.sign;
            return (
              <button
                key={item.sign}
                type="button"
                onClick={() => setSign(item.sign)}
                className={choiceButton(active)}
              >
                <p className="text-lg">
                  {item.symbol} <span className="font-semibold">{item.sign}</span>
                </p>
                <p className={`mt-1 text-xs ${active ? "text-white/80" : "text-black/60"}`}>
                  {item.window}
                </p>
                <p className={`mt-1 text-xs ${active ? "text-white" : "text-violet-800"}`}>
                  ↔ {item.opposite}
                  {isOpp && !active ? " · Gegenpol" : ""}
                </p>
              </button>
            );
          })}
        </div>
        {sign ? (
          <div className="mt-6 rounded-2xl border border-violet-500/25 bg-violet-500/10 p-5">
            <p className="text-lg font-semibold">Das steckt für dich drin, {sign}</p>
            <ul className="mt-3 space-y-2 text-base leading-7 text-black/75">
              <li>• dein Profil mit Stärken und Schattenseiten</li>
              <li>• dein Gegenpol {opposite} und was er dir zeigt</li>
              <li>• dein Mantra und dein Alltagsexperiment</li>
              <li>• deine Mondtermine 2027 mit Uhrzeit</li>
            </ul>
            <Link href={BOOK_CHECKOUT_HREF} className={`${btnPrimary} mt-5`}>
              {bookCta} · {eur(BOOK_PRICE)}
            </Link>
          </div>
        ) : null}
      </section>

      <section className={sectionCard}>
        <p className={`${eyebrow} text-center`}>Kennst du das?</p>
        <h2 className="mx-auto mt-2 max-w-2xl text-center text-2xl font-semibold tracking-tight sm:text-3xl">
          Manchmal fühlt sich das Leben an wie eine Nachricht.
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["11:11", "Du schaust auf die Uhr – und da ist sie wieder, diese Zahl."],
            [
              "„Gerade …“",
              "Du denkst an jemanden, und genau in diesem Moment meldet sich diese Person.",
            ],
            [
              "Ein Satz",
              "Ein Satz in einem Buch, der wirkt, als wäre er nur für dich geschrieben.",
            ],
            [
              "Ein Ziehen",
              "Dieses stille Gefühl: Etwas in mir will sich verändern. Ich weiß nur noch nicht, was.",
            ],
          ].map(([title, body]) => (
            <article key={title} className={card}>
              <h3 className="text-lg font-semibold text-violet-800">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-black/70">{body}</p>
            </article>
          ))}
        </div>
        <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-7 text-black/75 sm:text-base">
          Wir nennen das ein Zeichen des Universums. Das schönste Zeichen kommt
          nicht von außen. Du trägst längst eines in dir: dein Sternzeichen. Es
          wartet nicht darauf, gedeutet zu werden – sondern darauf, ins
          Gleichgewicht zu kommen.
        </p>
        <div className="mt-6 text-center">
          <a href="#zeichen" className={btnPrimary}>
            Zeig mir mein Zeichen
          </a>
        </div>
      </section>

      <section id="blick" className={sectionCard}>
        <p className={eyebrow}>Ein Blick hinein</p>
        <h2 className="mt-2 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
          Drei Seiten aus dem Buch.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/70 sm:text-base">
          Cover, die sechs Achsen und eine Zeichenseite. Tippe auf eine Seite,
          um sie größer zu sehen – oder lade die Leseprobe (11 Seiten) herunter.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {BOOK_PREVIEWS.map((page) => (
            <button
              key={page.src}
              type="button"
              onClick={() => setPreview(page)}
              className="group overflow-hidden rounded-2xl border border-black/10 bg-white text-left transition hover:border-violet-500/40"
            >
              <span className="relative block aspect-[3/4] overflow-hidden">
                <Image
                  src={page.src}
                  alt={page.alt}
                  fill
                  quality={55}
                  sizes="(max-width: 640px) calc(100vw - 2rem), 33vw"
                  className="object-cover object-top transition duration-300 group-hover:scale-[1.02]"
                />
              </span>
              <span className="block px-4 py-3 text-sm font-medium text-violet-800">
                {page.label}
              </span>
            </button>
          ))}
        </div>
        <a
          href="/downloads/Leseprobe-Dein-Sternzeichen-in-Balance.pdf"
          download
          className={`${btnSecondary} mt-6`}
        >
          Leseprobe herunterladen
        </a>

        <p className={`${eyebrow} mt-12`}>Das Zeichen hinter allen Zeichen</p>
        <h2 className="mt-2 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
          Wer bemerkt eigentlich das Zeichen?
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/70 sm:text-base">
          Nicht dein Körper, nicht deine Gedanken, nicht deine Gefühle – das
          stille Bewusstsein dahinter. Genau dort setzt dieses Workbook an.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            [
              "1",
              "Dein Zeichen",
              "Deine vertraute Qualität: deine Stärke und die Stelle, an der sie einseitig wird.",
            ],
            [
              "2",
              "Dein Gegenpol",
              "Das Zeichen gegenüber im Tierkreis. Es irritiert dich oft und schenkt dir genau das, was dir fehlt.",
            ],
            [
              "3",
              "Die dritte Perspektive",
              "Das Bewusstsein, das beide Pole sieht und keiner davon ist. Von hier aus wählst du frei.",
            ],
          ].map(([n, title, body]) => (
            <article key={n} className={card}>
              <p className="text-sm font-semibold text-violet-800">{n}</p>
              <h3 className="mt-2 text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-black/70">{body}</p>
            </article>
          ))}
        </div>
        <blockquote className="mx-auto mt-8 max-w-2xl text-center text-lg italic leading-8 text-violet-900">
          „Ich bin nicht mein Körper, nicht meine Gedanken, nicht meine
          Gefühle. Ich bin das Licht, in dem sie erscheinen.“
        </blockquote>
      </section>

      <section className={sectionCard}>
        <p className={eyebrow}>Was dich erwartet</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Vier Teile. Ein bewussteres Jahr.
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {[
            [
              "Teil I",
              "Das Fundament: Bewusstsein",
              "Die dritte Perspektive, die Frage „Wer bin ich?“ und stoische Gelassenheit für den Alltag.",
            ],
            [
              "Teil II",
              "Der Tierkreis als Spiegel",
              "Alle 12 Zeichen: Profil, Alltagsexperiment, vier Stufen des Bewusstseins, Mantra und Mondtermine 2027.",
            ],
            [
              "Teil III",
              "Sieben Tage Praxis",
              "Eine Woche, 10 bis 15 Minuten am Tag. Vom Muster bis zum ersten neuen Schritt.",
            ],
            [
              "Teil IV",
              "Dein kosmisches Jahr 2027",
              "Neu- und Vollmonde mit Uhrzeit, Finsternisse, Merkur rückläufig, Sonnen-Tore, Rituale, zwölf Monatsseiten.",
            ],
          ].map(([kicker, title, body]) => (
            <article key={kicker}>
              <p className={eyebrow}>{kicker}</p>
              <h3 className="mt-2 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-black/70">{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={sectionCard}>
        <p className={eyebrow}>Was du so kaum findest</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Mehr als ein Horoskop. Ein Begleiter.
        </h2>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            "Astrologie trifft Bewusstsein – Tierkreis, Stoa und der stille Beobachter in einem roten Faden.",
            "Deine Mondtermine 2027: für jedes Zeichen Neumond und Vollmond mit Datum und Uhrzeit.",
            "Die Vollmond-Achsen als monatliches Balance-Training.",
            "Die totale Sonnenfinsternis am 2. August 2027 im Löwen, mit einer Reflexion für diesen Tag.",
            "12 Mantras und 12 Körperanker für den Alltag.",
            "Druckvorlagen: Journal, Neu- und Vollmondblatt, Wochen-Tracker.",
          ].map((item) => (
            <li key={item} className={`${card} text-sm leading-6 text-black/70`}>
              <span className="font-medium text-violet-800">• </span>
              {item}
            </li>
          ))}
        </ul>
        <p className="mt-6 text-sm leading-6 text-black/70">
          Das Buch verspricht dir kein festes Schicksal. Es zeigt dir, wann 2027
          welche Zeitqualität ansteht, und hilft dir, sie bewusst zu nutzen.
        </p>
        <div className="mt-6">
          <Link href={BOOK_CHECKOUT_HREF} className={btnPrimary}>
            {bookCta}
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className={card}>
          <h2 className="text-2xl font-semibold tracking-tight">Ja, wenn du …</h2>
          <ul className="mt-5 space-y-2 text-sm leading-6 text-black/75">
            <li>• spürst, dass sich in dir etwas verändern will</li>
            <li>• dein Sternzeichen kennst – inklusive der Schatten</li>
            <li>• nicht nur gedeutet werden, sondern bewusster leben willst</li>
            <li>• für 2027 einen Rhythmus willst, der dich trägt</li>
            <li>• neugierig bist, wer du jenseits von Gedanken und Gefühlen bist</li>
          </ul>
        </div>
        <div className={card}>
          <h2 className="text-2xl font-semibold tracking-tight">Eher nicht, wenn du …</h2>
          <ul className="mt-5 space-y-2 text-sm leading-6 text-black/75">
            <li>• feste Versprechen über deine Zukunft erwartest</li>
            <li>• eine schnelle Lösung suchst, ohne selbst hinzuschauen</li>
            <li>• dir keine 10 Minuten am Tag nehmen möchtest</li>
          </ul>
          <p className="mt-6 text-sm text-violet-800">
            Wenn du links genickt hast, weißt du die Antwort schon.
          </p>
        </div>
      </section>

      <section className={sectionCard}>
        <p className={eyebrow}>Persönlicher Call · 20–30 Minuten</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Dein Perspektivenwechsel
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/70 sm:text-base">
          Du bringst eine Situation mit, die dich gerade beschäftigt. Gemeinsam
          schauen wir sie aus der dritten Perspektive an. Der Call ist eine
          Reflexion, kein zugesichertes Ergebnis und keine Beratung.
        </p>
        <ol className="mt-6 grid gap-4 md:grid-cols-2">
          {[
            ["1", "Was ist wirklich passiert?", "Tatsachen trennen von der Geschichte, die du dir erzählst."],
            ["2", "Dein Zeichen und dein Gegenpol", "Welches Muster ist aktiv – und welche Qualität fehlt dir jetzt?"],
            ["3", "Der Blick aus dem Bewusstsein", "Aus dem stillen Beobachter wird sichtbar, was die Situation zeigen kann."],
            ["4", "Ein möglicher nächster Schritt", "Zum Schluss hältst du fest, was du als Nächstes tun kannst."],
          ].map(([n, title, body]) => (
            <li key={n} className={card}>
              <p className="text-sm font-semibold text-violet-800">{n}</p>
              <p className="mt-1 font-semibold">{title}</p>
              <p className="mt-2 text-sm leading-6 text-black/70">{body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-6">
          <Link href={CALL_CHECKOUT_HREF} className={btnPrimary}>
            Perspektivenwechsel sichern · {eur(CALL_PRICE)}
          </Link>
          <p className="mt-3 text-sm text-black/70">
            Das Buch ist im Bundle bereits enthalten.
          </p>
        </div>
      </section>

      <section className={sectionCard}>
        <p className={eyebrow}>Wer hinter Zeichen des Universums steht</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          Hallo, ich bin Dominik.
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/75 sm:text-base">
          Ich schreibe und arbeite unter Zeichen des Universums: Astrologie als
          Spiegel, nicht als Vorhersage. Die dritte Perspektive – das
          Bewusstsein, das Zeichen und Gegenpol sieht – ist der rote Faden in
          diesem Buch.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/75 sm:text-base">
          Ich habe es geschrieben, damit du 2027 nicht mehr nur dein Horoskop
          liest, sondern einen Rhythmus hast, der dich wacher durchs Jahr trägt.
        </p>
      </section>

      <section id="angebot" className={sectionCard}>
        <p className={eyebrow}>Wähle dein Zeichen</p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          22,22 € und 77,77 € – Zufall?
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-black/70 sm:text-base">
          Viele sehen in doppelten Zahlen ein Zeichen: die 22 für Gleichgewicht,
          die 77 für innere Erkenntnis. Für ein Buch über Balance und ein
          Gespräch über neue Sichtweisen gibt es keine passenderen Preise. Die
          Zahlen sind die Endpreise, kein zugesichertes Ergebnis.
        </p>
        <p className="mt-3 text-sm font-medium text-violet-800">
          Guter Start: 7. Januar 2027 · erster Neumond des Jahres.
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <article className={card}>
            <p className={eyebrow}>Das Buch</p>
            <h3 className="mt-2 text-2xl font-semibold">Dein Sternzeichen in Balance</h3>
            <p className="mt-2 text-3xl font-semibold text-violet-800">{eur(BOOK_PRICE)}</p>
            <p className="mt-1 text-xs text-black/60">
              Endpreis · PDF · keine Umsatzsteuer (§ 19 UStG)
            </p>
            <ul className="mt-6 space-y-2 text-sm leading-6 text-black/75">
              <li>• 76 Seiten, Lila-Gold-Design</li>
              <li>• Alle 12 Zeichen mit Gegenpol und vier Stufen</li>
              <li>• Bewusstseinsübungen und 7-Tage-Weg</li>
              <li>• Kosmischer Kalender 2027</li>
              <li>• 4 Vorlagen zum Ausdrucken</li>
            </ul>
            <Link href={BOOK_CHECKOUT_HREF} className={`${btnPrimary} mt-8 w-full`}>
              {bookCta}
            </Link>
            <p className="mt-3 text-xs leading-5 text-black/60">
              PDF nach vollständiger Zahlung. Du liest am Gerät oder druckst
              selbst. Kein Versand eines gedruckten Buchs.
            </p>
          </article>

          <article className="rounded-2xl border border-violet-500/30 bg-violet-500/10 p-5">
            <p className={eyebrow}>Das vollständige Zeichen</p>
            <h3 className="mt-2 text-2xl font-semibold">Buch + Perspektivenwechsel</h3>
            <p className="mt-2 text-3xl font-semibold text-violet-800">{eur(CALL_PRICE)}</p>
            <p className="mt-1 text-xs text-black/60">
              Ein Endpreis. Das digitale Buch ist enthalten. Keine Umsatzsteuer
              (§ 19 UStG).
            </p>
            <ul className="mt-6 space-y-2 text-sm leading-6 text-black/75">
              <li>• Das komplette Buch</li>
              <li>• Persönlicher Call, 20–30 Minuten</li>
              <li>• Deine Situation aus der dritten Perspektive</li>
              <li>• Zeichen und Gegenpol, auf dich angewendet</li>
              <li>• Ein möglicher nächster Schritt, ohne Ergebnisgarantie</li>
            </ul>
            <Link href={CALL_CHECKOUT_HREF} className={`${btnPrimary} mt-8 w-full`}>
              Bundle wählen · {eur(CALL_PRICE)}
            </Link>
            <p className="mt-3 text-xs leading-5 text-black/60">
              Nach der Zahlung wählst du den Termin auf der Bestätigungsseite.
              20–30 Minuten.
            </p>
          </article>
        </div>

        <div className="mx-auto mt-8 max-w-3xl space-y-3 text-sm leading-6 text-black/70">
          <p>
            22,22 € und 77,77 € sind Endpreise. Als Kleinunternehmer im Sinne
            von § 19 UStG wird keine Umsatzsteuer ausgewiesen.
          </p>
          <p>
            Das Buch ist ein digitales PDF mit 76 Seiten. Nach vollständiger
            Zahlung speicherst du es auf der Bestätigungsseite. An die
            Checkout-E-Mail geht es nur, wenn du dort den Button nutzt. Ein
            gedrucktes Exemplar versenden wir nicht. Die Datei ist für deinen
            eigenen Gebrauch und nicht zur Weitergabe bestimmt.
          </p>
          <p>
            Der Perspektivenwechsel ist ein Gespräch von 20–30 Minuten zu einer
            Situation, die du mitbringst. Den Termin wählst du nach der Zahlung
            über den Link auf der Bestätigungsseite. Das Buch ist im Endpreis
            von {eur(CALL_PRICE)} enthalten.
          </p>
          <p>
            Verbraucher haben ein 14-tägiges Widerrufsrecht. Im Checkout
            stimmst du ausdrücklich zu, dass wir den digitalen Inhalt vor
            Ablauf der Frist bereitstellen, und nimmst zur Kenntnis, dass dein
            Widerrufsrecht für diesen digitalen Inhalt damit erlischt. Für den
            Call gilt dieselbe{" "}
            <Link href="/widerruf" className={inlineLink}>
              Widerrufsbelehrung
            </Link>
            , ohne dass diese Zustimmung ein Erlöschen für den Call behauptet.
            Einzelheiten auch in § 6 der{" "}
            <Link href="/agb" className={inlineLink}>
              AGB
            </Link>
            .
          </p>
          <p>
            Buch und Call sind Reflexion. Sie ersetzen keine medizinische oder
            psychotherapeutische Beratung. In einer akuten Krise wende dich an
            eine Ärztin, einen Arzt oder eine Beratungsstelle.
          </p>
          <p>
            Anbieter: {LEGAL_PROVIDER.name}, {LEGAL_PROVIDER.zipCity}.{" "}
            <Link href="/impressum" className={inlineLink}>Impressum</Link>
            {" · "}
            <Link href="/datenschutz" className={inlineLink}>Datenschutz</Link>
            {" · "}
            <Link href="/agb" className={inlineLink}>AGB</Link>
            {" · "}
            <Link href="/widerruf" className={inlineLink}>Widerruf</Link>
          </p>
        </div>
      </section>

      <section className={sectionCard}>
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Häufige Fragen
        </h2>
        <div className="mt-6 space-y-3">
          {SALES_FAQS.map((faq) => (
            <details key={faq.question} className={card}>
              <summary className="cursor-pointer list-none font-medium">
                {faq.question}
              </summary>
              <p className="mt-2 text-sm leading-6 text-black/70">{faq.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-white to-sky-500/10 p-6 text-center sm:p-8">
        <p className={eyebrow}>Wenn du bis hierhin gelesen hast</p>
        <h2 className="mx-auto mt-2 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
          … dann war das vielleicht dein Zeichen.
        </h2>
        <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href={CALL_CHECKOUT_HREF} className={btnPrimary}>
            Buch + Call · {eur(CALL_PRICE)}
          </Link>
          <Link href={BOOK_CHECKOUT_HREF} className={btnSecondary}>
            Nur das Buch · {eur(BOOK_PRICE)}
          </Link>
        </div>
        <p className="mx-auto mt-6 max-w-xl text-sm leading-6 text-black/70">
          Es gelten die <Link href="/agb" className={inlineLink}>AGB</Link>.
          Hinweise zum Widerruf stehen in der{" "}
          <Link href="/widerruf" className={inlineLink}>Widerrufsbelehrung</Link>.
        </p>
      </section>

      {preview ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={preview.alt}
          onClick={() => setPreview(null)}
        >
          <button
            type="button"
            className={`${btnSecondary} absolute right-4 top-4`}
            onClick={() => setPreview(null)}
          >
            Schließen
          </button>
          <Image
            src={preview.src}
            alt={preview.alt}
            width={804}
            height={1137}
            className="max-h-[90vh] w-auto max-w-full rounded-2xl border border-white/20 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      ) : null}
    </div>
  );
}
