"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { GiftBadge } from "@/components/GiftBadge";
import { PosterPreview } from "@/components/PosterPreview";
import type { AstroProfileResult } from "@/lib/astro/profile";
import type { StoredPlace } from "@/lib/astro/profile-client-storage";
import { posterBirthLine } from "@/lib/poster/layout";
import { PRICE_POSTER } from "@/lib/poster/product";
import { btnPrimary, nightCard } from "@/lib/ui";

const price = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(PRICE_POSTER);

/** Poster-Angebot nach dem Ergebnis, mit dem eigenen Himmel als Vorschau. */
export function PosterTeaser({
  birthdate,
  birthtime,
  place,
}: {
  birthdate: string;
  birthtime: string;
  place: StoredPlace;
}) {
  const [profile, setProfile] = useState<AstroProfileResult | null>(null);
  const { lat, lon, countryCode } = place;
  const placeName = place.city || place.label;

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/tools/profile", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ date: birthdate, time: birthtime, location: { name: placeName, lat, lon, countryCode } }),
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { profile?: AstroProfileResult } | null) => setProfile(data?.profile ?? null))
      .catch(() => {
        /* Ohne Vorschau bleibt der Hinweis mit Knopf stehen. */
      });
    return () => controller.abort();
  }, [birthdate, birthtime, placeName, lat, lon, countryCode]);

  return (
    <section className={nightCard}>
      <div className="flex flex-col items-center gap-7 sm:flex-row sm:gap-9">
        {profile ? (
          <div className="w-56 shrink-0">
            <PosterPreview profile={profile} name="" birthLine={posterBirthLine(birthdate, birthtime, placeName)} />
          </div>
        ) : null}
        <div className="w-full">
          <GiftBadge>Ideal als Geschenk</GiftBadge>
          <h2 className="mt-4 text-balance text-2xl font-semibold tracking-tight">Häng dir deinen Himmel an die Wand</h2>
          <p className="mt-3 text-base leading-7 text-white/85">
            Genau so standen Sonne, Mond und Planeten, als du auf die Welt kamst. Jetzt als Poster mit deinem Namen und
            einem Text nur für dich. Oder für jemanden, den du liebst.
          </p>
          <p className="mt-3 text-base font-semibold leading-7 text-gold">
            Zum Herunterladen und Selbstausdrucken (kein Versand per Post)
          </p>
          <Link href="/poster" className={`${btnPrimary} mt-5 w-full sm:w-auto`}>
            Mein Poster ansehen · {price}
          </Link>
        </div>
      </div>
    </section>
  );
}
