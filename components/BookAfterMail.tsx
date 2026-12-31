import Image from "next/image";
import Link from "next/link";
import type { ZodiacSign } from "@/lib/astro/signs";
import { PRICE_SIGN_BOOK, signBookBySign } from "@/lib/sign-books";
import { btnPrimary } from "@/lib/ui";

const price = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(PRICE_SIGN_BOOK);

/** Buch-Hinweis, nachdem die kostenlose E-Mail unterwegs ist. Ohne Zeichen geht es zur Auswahl. */
export function BookAfterMail({ sign }: { sign?: ZodiacSign }) {
  const book = signBookBySign(sign ?? "Krebs");
  return (
    <div className="mt-6 flex flex-col items-center gap-6 border-t border-white/15 pt-6 sm:flex-row sm:items-start">
      <Image
        src={book.cover}
        alt={sign ? `Buch ${sign} 2027: ${book.title}` : ""}
        width={638}
        height={906}
        quality={65}
        sizes="128px"
        className="w-32 shrink-0 rounded-lg shadow-xl shadow-black/60"
      />
      <div className="w-full">
        <h3 className="text-xl font-semibold tracking-tight">
          {sign ? "Kennst du das von dir?" : "Es gibt ein Buch nur für dein Zeichen"}
        </h3>
        {sign ? <p className="mt-3 font-heading text-lg leading-7 text-gold">{book.known[0]}</p> : null}
        <p className="mt-3 text-base leading-7 text-white/85">
          {sign
            ? `Im ${sign}-Buch liest du, warum du so bist und was dir 2027 hilft.`
            : "Du liest, warum du so bist, was dir hilft und wie dein Jahr 2027 wird."}
        </p>
        <Link href={sign ? book.href : "/buch"} className={`${btnPrimary} mt-5 w-full sm:w-auto`}>
          {sign ? `${sign}-Buch ansehen` : "Mein Buch finden"} · {price}
        </Link>
      </div>
    </div>
  );
}
