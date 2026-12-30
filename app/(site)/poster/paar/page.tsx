import type { Metadata } from "next";
import { CouplePosterStudio } from "@/components/CouplePosterStudio";
import { PageIntro } from "@/components/PageIntro";
import { coupleGiftLabel } from "@/lib/poster/gift";
import { photoStorageReady } from "@/lib/poster/photo";
import { posterSaleOpen } from "@/lib/poster/product";
import { posterPrintOpen } from "@/lib/poster/versions";

export const metadata: Metadata = {
  title: "Paarposter mit Foto: Geschenk für Paare und zum Valentinstag",
  description: "Euer Foto, eure Namen und eure beiden Geburtshimmel auf einem Poster. Ideal als Geschenk, zum Herunterladen und Selbstausdrucken.",
  alternates: { canonical: "/poster/paar" },
};

export const dynamic = "force-dynamic";

export default function CouplePosterPage() {
  return (
    <div className="mx-auto w-full max-w-4xl space-y-8">
      <PageIntro
        eyebrow={coupleGiftLabel()}
        title="Ihr zwei, mitten im Sternenhimmel"
      >
        <p>Euer Foto, eure Namen und die beiden Himmel, unter denen ihr geboren wurdet.{" "}
          {posterPrintOpen()
            ? "Als fertiges Poster zu euch nach Hause oder sofort als Datei."
            : "Lade euer Poster herunter und druck es aus."}
        </p>
      </PageIntro>
      <CouplePosterStudio saleOpen={posterSaleOpen()} printOpen={posterPrintOpen()} photoReady={photoStorageReady()} />
    </div>
  );
}
