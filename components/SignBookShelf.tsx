import Image from "next/image";
import Link from "next/link";
import { SIGN_WINDOW } from "@/lib/sales-book";
import { SIGN_BOOKS } from "@/lib/sign-books";

/** Die zwölf Jahresbücher als Regal, jedes Cover führt auf seine Buchseite. */
export function SignBookShelf() {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-8">
      {SIGN_BOOKS.map((book, i) => (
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
              priority={i < 4}
              sizes="(max-width: 640px) 44vw, (max-width: 1024px) 30vw, 220px"
              className="w-full rounded-lg shadow-lg shadow-black/25 transition group-hover:-translate-y-1"
            />
            <span className="mt-3 block font-heading text-lg font-semibold">{book.sign}</span>
            <span className="block text-sm text-black/65">{SIGN_WINDOW[book.sign]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
