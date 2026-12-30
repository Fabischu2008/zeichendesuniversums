import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { PosterStudio } from "@/components/PosterStudio";
import { posterSaleOpen } from "@/lib/poster/product";
import { posterPrintOpen } from "@/lib/poster/versions";

export const metadata: Metadata = {
  title: "Dein Himmel als Poster",
  description: "Dein persönliches Geburtshoroskop als Poster: mit deinem Namen und allen Planeten, sofort zum Herunterladen und Selbstausdrucken.",
  alternates: { canonical: "/poster" },
};

export const dynamic = "force-dynamic";

export default function PosterPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <PageIntro
        eyebrow="Dein persönliches Poster"
        title="Dein Himmel an deiner Wand"
      >
        <p>So standen Sonne, Mond und Planeten, als du geboren wurdest.{" "}
          {posterPrintOpen()
            ? "Als fertiges Poster zu dir nach Hause oder sofort als Datei."
            : "Lade deinen Himmel als Poster herunter und druck ihn aus."}
        </p>
      </PageIntro>
      <PosterStudio saleOpen={posterSaleOpen()} printOpen={posterPrintOpen()} />
    </div>
  );
}
