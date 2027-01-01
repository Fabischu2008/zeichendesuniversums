import Image from "next/image";
import { eyebrow, sectionCard } from "@/lib/ui";

/** Wer hinter der Seite steht. Text in Dominiks Worten, nur leicht geglättet. */
export function AboutDominik() {
  return (
    <section className={sectionCard}>
      <div className="grid items-center gap-6 sm:grid-cols-[220px_1fr] sm:gap-10">
        <Image
          src="/images/dominik.jpg"
          alt="Dominik lächelt in die Kamera"
          width={800}
          height={800}
          quality={75}
          sizes="220px"
          className="mx-auto w-44 rounded-full border-4 border-gold shadow-lg sm:w-full"
        />
        <div>
          <p className={eyebrow}>Wer steckt dahinter?</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Hallo, ich bin Dominik
          </h2>
          <div className="mt-4 space-y-3 text-lg leading-8 text-black/80">
            <p>
              Ich möchte Menschen zu mehr Bewusstsein führen. Damit du dich nicht
              verlierst: nicht in den schlechten Momenten und auch nicht in den
              ganz guten.
            </p>
            <p>
              Jedes Sternzeichen hat Muster, die es immer wieder ausbremsen. Die
              Astrologie hilft dir, deine zu erkennen. Und was du erkennst,
              kannst du durchbrechen.
            </p>
            <p className="font-heading text-xl text-violet-950">
              Ich möchte Licht für die Menschen bringen.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
