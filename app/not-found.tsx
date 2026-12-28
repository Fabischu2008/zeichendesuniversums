import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { SignPicker2027 } from "@/components/SignPicker2027";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { btnPrimary, sectionCard } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Seite nicht gefunden",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl space-y-8 px-4 py-8 sm:px-6 sm:py-10">
        <PageIntro eyebrow="Seite nicht gefunden" title="Diese Seite gibt es nicht">
          <p>Vielleicht ist der Link alt. Tippe auf dein Sternzeichen oder geh zur Startseite.</p>
          <Link href="/" className={btnPrimary}>
            Zur Startseite
          </Link>
        </PageIntro>
        <section className={sectionCard}>
          <h2 className="mb-5 text-2xl font-semibold tracking-tight">Was ist dein Sternzeichen?</h2>
          <SignPicker2027 />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
