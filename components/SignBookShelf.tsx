import Image from "next/image";
import Link from "next/link";
import type { ZodiacSign } from "@/lib/astro/signs";
import { SIGN_BOOKS } from "@/lib/sign-books";

/** Die zwölf Jahresbücher als Regal, jedes Cover führt auf seine Buchseite. */
export function SignBookShelf({ exclude }: { exclude?: ZodiacSign }) {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 sm:gap-5 lg:grid-cols-6">
      {SIGN_BOOKS.filter((b) => b.sign !== exclude).map((book) => (
        <li key={book.id}>
          <Link
            href={book.href}
            className="group block rounded-xl text-center outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <Image
              src={book.cover}
              alt={`Buch ${book.sign} 2027: ${book.title}`}
              width={320}
              height={454}
              quality={65}
              sizes="(max-width: 640px) 30vw, (max-width: 1024px) 22vw, 180px"
              className="w-full rounded-lg shadow-lg shadow-black/40 transition group-hover:-translate-y-1"
            />
            <span className="mt-2 block text-sm font-semibold">{book.sign}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
