"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useInnerStep } from "@/hooks/useInnerStep";
import { EmailForm } from "@/components/EmailForm";
import { VollreportCoachingCta } from "@/components/VollreportCoachingCta";
import { ZODIAC_SIGNS, ZODIAC_SYMBOLS, type ZodiacSign } from "@/lib/astro/signs";
import {
  LOVE_BY_SIGN,
  LOVE_PATTERNS,
  LOVE_QUESTIONS,
  LOVE_TEST_PATH,
  lovePatternFromAnswers,
  type LovePatternKey,
} from "@/lib/love-test";
import { SIGN_WINDOW } from "@/lib/sales-book";
import { btnGhost, card, choiceButton, eyebrow, inlineLink, sectionCard } from "@/lib/ui";

/** Wechselnde Reihenfolge, damit nicht immer dieselbe Antwort oben steht. */
const ORDERS: LovePatternKey[][] = [
  ["kuemmern", "warten", "mauer", "sturm"],
  ["sturm", "mauer", "warten", "kuemmern"],
  ["warten", "sturm", "kuemmern", "mauer"],
  ["mauer", "kuemmern", "sturm", "warten"],
];

const total = LOVE_QUESTIONS.length + 1;

export function LoveTest() {
  const [answers, setAnswers] = useState<LovePatternKey[]>([]);
  const [sign, setSign] = useState<ZodiacSign | null>(null);
  const topRef = useRef<HTMLDivElement | null>(null);
  const movedRef = useRef(false);

  const step = answers.length;
  const question = LOVE_QUESTIONS[step];

  useEffect(() => {
    if (!movedRef.current) return;
    topRef.current?.scrollIntoView({ block: "start" });
    topRef.current?.focus({ preventScroll: true });
  }, [step, sign]);

  function answer(key: LovePatternKey) {
    movedRef.current = true;
    setAnswers((a) => [...a, key]);
  }

  function back() {
    movedRef.current = true;
    setAnswers((a) => a.slice(0, -1));
  }

  useInnerStep(step > 0, () => {
    if (!sign) return back();
    movedRef.current = true;
    setSign(null);
  });

  function restart() {
    movedRef.current = true;
    setAnswers([]);
    setSign(null);
  }

  if (question || !sign) {
    return (
      <section
        ref={topRef}
        tabIndex={-1}
        className={`${sectionCard} scroll-mt-28 outline-none`}
      >
        <p className={eyebrow}>
          Frage {step + 1} von {total}
        </p>
        <div aria-hidden className="mt-3 h-1.5 overflow-hidden rounded-full bg-black/10">
          <div
            className="h-full rounded-full bg-gold transition-[width]"
            style={{ width: `${((step + 1) / total) * 100}%` }}
          />
        </div>
        <h2 className="mt-5 text-2xl font-semibold tracking-tight sm:text-3xl">
          {question ? question.question : "Und welches Sternzeichen bist du?"}
        </h2>

        {question ? (
          <div className="mt-6 grid gap-3">
            {ORDERS[step % ORDERS.length].map((key) => (
              <button
                key={`${step}-${key}`}
                type="button"
                onClick={() => answer(key)}
                className={`${choiceButton(false)} text-base leading-6`}
              >
                {question.answers[key]}
              </button>
            ))}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {ZODIAC_SIGNS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  movedRef.current = true;
                  setSign(s);
                }}
                className="flex min-h-16 items-center gap-2 rounded-2xl border border-gold-ink/25 bg-white px-3 py-3 text-left outline-none transition hover:border-gold-ink focus-visible:ring-2 focus-visible:ring-violet-500/60"
              >
                <span aria-hidden className="text-2xl text-gold-ink">
                  {ZODIAC_SYMBOLS[s]}
                  {"\uFE0E"}
                </span>
                <span>
                  <span className="block text-[15px] font-semibold">{s}</span>
                  <span className="block text-sm text-black/60">{SIGN_WINDOW[s]}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        {step > 0 ? (
          <button type="button" onClick={back} className={`${btnGhost} mt-5 -ml-4`}>
            ← Eine Frage zurück
          </button>
        ) : null}
      </section>
    );
  }

  const pattern = LOVE_PATTERNS[lovePatternFromAnswers(answers)];
  const love = LOVE_BY_SIGN[sign];

  return (
    <div ref={topRef} tabIndex={-1} className="scroll-mt-28 space-y-6 outline-none sm:space-y-8">
      <section className="rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-gold">
          Dein Liebesmuster
        </p>
        <h2 className="mt-2 text-4xl font-semibold tracking-tight">{pattern.name}</h2>
        <p className="mt-3 font-heading text-xl text-gold">{pattern.claim}</p>
        <p className="mt-4 text-base leading-7 text-white/90">{pattern.text}</p>
        <p className="mt-3 text-base leading-7 text-white/75">{pattern.why}</p>
      </section>

      <section className={sectionCard}>
        <h2 className="text-2xl font-semibold tracking-tight">Was dir jetzt hilft</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className={card}>
            <p className={eyebrow}>Sag diesen Satz</p>
            <p className="mt-2 text-base leading-7">„{pattern.sentence}“</p>
          </div>
          <div className={card}>
            <p className={eyebrow}>Probier das aus</p>
            <p className="mt-2 text-base leading-7">{pattern.step}</p>
          </div>
        </div>
      </section>

      <section className={sectionCard}>
        <h2 className="text-2xl font-semibold tracking-tight">Als {sign} in der Liebe</h2>
        <p className="mt-3 text-base leading-7 text-black/80">{love.need}</p>
        <p className="mt-4 text-base leading-7 text-black/80">
          Diesen Satz sagst du vielleicht zu selten:{" "}
          <strong className="font-semibold">„{love.sentence}“</strong>
        </p>
      </section>

      <VollreportCoachingCta context="relationship" sign={sign} />

      <section className="rounded-3xl border border-gold-ink/20 bg-gold/10 p-6 sm:p-8">
        <div className="grid gap-6 md:grid-cols-2 md:items-center">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Der ganze Guide, kostenlos
            </h2>
            <p className="mt-3 text-base leading-7 text-black/75">
              Alle vier Muster, alle zwölf Sternzeichen und sieben kleine
              Schritte für eine Woche. Zum Lesen, Ausfüllen und Weitergeben.
            </p>
          </div>
          <div className="rounded-2xl border border-black/5 bg-white p-5">
            <EmailForm
              source="liebes_test"
              redirectTo={`${LOVE_TEST_PATH}/guide`}
              submitLabel="Guide kostenlos laden"
            />
            <p className="mt-3 text-sm leading-6 text-black/65">
              Wie wir mit deiner Adresse umgehen, steht in der{" "}
              <Link href="/datenschutz" className={inlineLink}>
                Datenschutzerklärung
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <p className="text-sm leading-6 text-black/65">
        Der Test ist ein Spiegel zum Nachdenken, keine Diagnose. Macht dir
        jemand Angst oder tut dir weh, liegt das nicht an deinem Muster. Das
        Hilfetelefon „Gewalt gegen Frauen“ erreichst du kostenlos und rund um
        die Uhr unter 116 016.
      </p>

      <button type="button" onClick={restart} className={`${btnGhost} -ml-4`}>
        Test noch einmal machen
      </button>
    </div>
  );
}
