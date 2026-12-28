import Image from "next/image";
import Link from "next/link";
import { isZodiacSign } from "@/lib/astro/signs";
import { PRICE_SIGN_BOOK, signBookBySign } from "@/lib/sign-books";
import { btnPrimary, eyebrowOnNight, nightCard } from "@/lib/ui";

const price = new Intl.NumberFormat("de-DE", {
  style: "currency",
  currency: "EUR",
}).format(PRICE_SIGN_BOOK);

/** Buch-Hinweis nach einem Ergebnis: mit bekanntem Zeichen direkt das passende Buch. */
export function VollreportCoachingCta({
  context = "astro",
  sign,
}: {
  context?: "astro" | "relationship" | "blog";
  sign?: string | null;
}) {
  const book = sign && isZodiacSign(sign) ? signBookBySign(sign) : null;
  const text =
    context === "relationship"
      ? "Im Buch liest du, was dir in der Liebe hilft und was 2027 auf dich zukommt."
      : "Im Buch liest du, warum du so bist, was dir hilft und was 2027 auf dich zukommt.";

  return (
    <section className={nightCard}>
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-8">
        <Image
          src={(book ?? signBookBySign("Krebs")).cover}
          alt=""
          width={638}
          height={906}
          quality={65}
          sizes="128px"
          className="w-32 shrink-0 rounded-lg shadow-xl shadow-black/60"
        />
        <div className="w-full">
          <p className={eyebrowOnNight}>Dein Jahr 2027</p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight">
            {book ? `Dein ${book.sign}-Buch: ${book.title}` : "Es gibt ein Buch nur für dein Zeichen"}
          </h2>
          <p className="mt-3 text-base leading-7 text-white/85">{text}</p>
          <Link href={book?.href ?? "/buch"} className={`${btnPrimary} mt-5 w-full sm:w-auto`}>
            {book ? `${book.sign}-Buch ansehen` : "Mein Buch finden"} · {price}
          </Link>
        </div>
      </div>
    </section>
  );
}
