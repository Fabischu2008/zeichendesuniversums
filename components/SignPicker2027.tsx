import Link from "next/link";
import { ZODIAC_SIGNS, ZODIAC_SYMBOLS, type ZodiacSign } from "@/lib/astro/signs";
import { SIGN_WINDOW } from "@/lib/sales-book";
import { year2027Href } from "@/lib/year-2027";

/** Zwölf große Kacheln, jede führt auf die persönliche 2027-Seite. */
export function SignPicker2027({ current }: { current?: ZodiacSign }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {ZODIAC_SIGNS.filter((s) => s !== current).map((sign) => (
        <li key={sign}>
          <Link
            href={year2027Href(sign)}
            className="flex h-full min-h-16 items-center gap-1.5 rounded-2xl border border-violet-500/20 bg-white px-2.5 py-3 min-[380px]:gap-2 min-[380px]:px-3 sm:gap-3 sm:px-4 outline-none transition hover:border-violet-600 hover:bg-violet-500/5 focus-visible:ring-2 focus-visible:ring-violet-500/60"
          >
            <span aria-hidden className="text-xl text-violet-700 min-[380px]:text-2xl">
              {ZODIAC_SYMBOLS[sign]}
              {"\uFE0E"}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold min-[380px]:text-[15px] sm:text-base">{sign}</span>
              <span className="block text-xs text-black/60">{SIGN_WINDOW[sign]}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
