import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { SignPicker2027 } from "@/components/SignPicker2027";
import { SITE_NAME, SOCIAL_PREVIEW_IMAGE, SOCIAL_PREVIEW_IMAGE_SIZE } from "@/lib/brand";
import { absoluteUrl } from "@/lib/site";
import { sectionCard } from "@/lib/ui";
import { YEAR_2027_PATH } from "@/lib/year-2027";

const description =
  "Ein Wort für dein Jahr: Wähle dein Sternzeichen und lies kostenlos, was 2027 für dich bereithält, mit deinen wichtigsten Mondterminen.";

export const metadata: Metadata = {
  title: "Dein 2027: Was bringt das Jahr deinem Sternzeichen?",
  description,
  alternates: { canonical: YEAR_2027_PATH },
  openGraph: {
    title: `Dein 2027 · ${SITE_NAME}`,
    description,
    url: absoluteUrl(YEAR_2027_PATH),
    images: [
      {
        url: absoluteUrl(SOCIAL_PREVIEW_IMAGE),
        ...SOCIAL_PREVIEW_IMAGE_SIZE,
        alt: SITE_NAME,
        type: "image/jpeg",
      },
    ],
  },
};

export default function Year2027Page() {
  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageIntro
        eyebrow="Kostenlos, ohne Anmeldung"
        title="Dein 2027 hat ein Wort. Welches ist deins?"
      >
        <p>
          Tippe auf dein Sternzeichen. Du siehst sofort dein Wort für das Jahr,
          was dahintersteckt und welche Tage du dir merken solltest.
        </p>
      </PageIntro>
      <section className={sectionCard}>
        <h2 className="mb-5 text-2xl font-semibold tracking-tight">
          Wähle dein Sternzeichen
        </h2>
        <SignPicker2027 />
      </section>
    </div>
  );
}
