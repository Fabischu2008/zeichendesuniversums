import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { VollreportCoachingCta } from "@/components/VollreportCoachingCta";
import { LOVE_GUIDE_PDF, LOVE_TEST_PATH } from "@/lib/love-test";
import { btnPrimary, btnSecondary, sectionCard } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Dein Liebesmuster herunterladen",
  robots: { index: false, follow: false },
};

export default function LoveGuideDownloadPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageIntro eyebrow="Kostenlos" title="Hier ist dein Guide">
        <p>Danke! Lade ihn herunter und lies ihn in Ruhe.</p>
      </PageIntro>
      <section className={sectionCard}>
        <div className="flex flex-col gap-3">
          <a href={LOVE_GUIDE_PDF} download className={btnPrimary}>
            Guide herunterladen
          </a>
          <Link href={LOVE_TEST_PATH} className={btnSecondary}>
            Zurück zum Test
          </Link>
          <Link href="/tools/compatibility" className={btnSecondary}>
            Passt ihr zusammen? Zur Paaranalyse
          </Link>
        </div>
      </section>
      <VollreportCoachingCta context="relationship" />
    </div>
  );
}
