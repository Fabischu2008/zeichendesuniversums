import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { PosterStudio } from "@/components/PosterStudio";
import { posterSaleOpen } from "@/lib/poster/product";

export const metadata: Metadata = {
  title: "Dein Himmel als Poster",
  description: "Dein persönliches Geburtshoroskop als Poster: mit deinem Namen und allen Planeten, sofort zum Herunterladen.",
  alternates: { canonical: "/poster" },
  // Entwurf: erst mit dem Verkaufsstart für Suchmaschinen freigeben.
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function PosterPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <PageIntro
        back={{ href: "/tools/birth-chart", label: "Zum Horoskop" }}
        eyebrow="Dein persönliches Poster"
        title="Dein Himmel an deiner Wand"
      >
        <p>So standen Sonne, Mond und Planeten, als du geboren wurdest. Dieser Moment gehört dir.</p>
      </PageIntro>
      <PosterStudio saleOpen={posterSaleOpen()} />
    </div>
  );
}
