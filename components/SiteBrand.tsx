"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BackButton } from "@/components/BackButton";

/** Logo und Name, auf Unterseiten mit Zurück-Knopf davor und am Handy kompakter. */
export function SiteBrand() {
  const home = usePathname() === "/";
  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:gap-4">
      {home ? null : <BackButton />}
      <Link href="/" className={`inline-flex min-w-0 items-center ${home ? "gap-3" : "gap-2 sm:gap-3"}`}>
        <Image
          src="/images/logo-eye-inline.png"
          alt=""
          width={64}
          height={64}
          sizes="64px"
          quality={65}
          className={`object-contain ${home ? "h-16 w-16" : "my-2 hidden h-12 w-12 min-[360px]:block sm:my-0 sm:h-16 sm:w-16"}`}
          aria-hidden
        />
        <span
          className={`font-semibold tracking-tight ${home ? "" : "max-w-24 text-sm leading-tight sm:max-w-none sm:text-base lg:max-w-28 xl:max-w-none"}`}
        >
          Zeichen des Universums
        </span>
      </Link>
    </div>
  );
}
