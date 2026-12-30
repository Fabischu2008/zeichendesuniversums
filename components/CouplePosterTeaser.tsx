import Link from "next/link";
import { GiftBadge } from "@/components/GiftBadge";
import type { PersonForm } from "@/components/PersonFields";
import { PosterCanvas } from "@/components/PosterPreview";
import type { AstroProfileResult } from "@/lib/astro/profile";
import { writeCoupleDraft, writeCouplePhoto } from "@/lib/poster/couple-draft";
import { coupleGiftLabel } from "@/lib/poster/gift";
import { buildCoupleShapes } from "@/lib/poster/layout";
import { cleanPosterName, PRICE_COUPLE_POSTER } from "@/lib/poster/product";
import { coupleTextLines, posterSignature } from "@/lib/poster/texts";
import { btnPrimary, nightCard } from "@/lib/ui";

const price = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" }).format(PRICE_COUPLE_POSTER);

/** Angebot unter der Paaranalyse, mit dem Himmel der beiden als Vorschau. */
export function CouplePosterTeaser({
  a,
  b,
  profileA,
  profileB,
}: {
  a: PersonForm;
  b: PersonForm;
  profileA: AstroProfileResult;
  profileB: AstroProfileResult;
}) {
  return (
    <section className={nightCard}>
      <div className="flex flex-col items-center gap-7 sm:flex-row sm:gap-9">
        <div className="w-56 shrink-0">
          <PosterCanvas
            label="Vorschau: euer Paarposter"
            shapes={buildCoupleShapes({
              a: { profile: profileA, name: cleanPosterName(a.name) },
              b: { profile: profileB, name: cleanPosterName(b.name) },
              withPhoto: true,
              text: coupleTextLines("vorschlag", "", profileA, profileB),
              signature: posterSignature("vorschlag", true),
              sinceLine: "",
            })}
          />
        </div>
        <div className="w-full">
          <GiftBadge>{coupleGiftLabel()}</GiftBadge>
          <h2 className="mt-4 text-balance text-2xl font-semibold tracking-tight">Ihr zwei, mitten im Sternenhimmel</h2>
          <p className="mt-3 text-base leading-7 text-white/85">
            Euer Foto, eure Namen und die Himmel, unter denen ihr geboren wurdet. Ein Geschenk, das es nur einmal gibt.
          </p>
          <p className="mt-3 text-base font-semibold leading-7 text-gold">
            Zum Herunterladen und Selbstausdrucken (kein Versand per Post)
          </p>
          <Link
            href="/poster/paar"
            onClick={() => {
              writeCouplePhoto(null);
              writeCoupleDraft({ a, b, since: "", textMode: "vorschlag", customText: "" });
            }}
            className={`${btnPrimary} mt-5 w-full sm:w-auto`}
          >
            Unser Poster gestalten · {price}
          </Link>
        </div>
      </div>
    </section>
  );
}
