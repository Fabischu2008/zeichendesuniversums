import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { SITE_NAME, SOCIAL_PREVIEW_IMAGE, SOCIAL_PREVIEW_IMAGE_SIZE } from "@/lib/brand";
import { LOVE_TEST_PATH } from "@/lib/love-test";
import { absoluteUrl } from "@/lib/site";
import { LoveTest } from "./LoveTest";

const title = "Liebes-Test: Warum gerätst du immer an dieselben?";
const description =
  "Sechs Fragen, vier Liebesmuster, ein Ergebnis. Kostenlos, ohne Anmeldung, passend zu deinem Sternzeichen.";
const ogImage = absoluteUrl(SOCIAL_PREVIEW_IMAGE);

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: LOVE_TEST_PATH },
  openGraph: {
    title: `${title} · ${SITE_NAME}`,
    description,
    url: absoluteUrl(LOVE_TEST_PATH),
    images: [{ url: ogImage, ...SOCIAL_PREVIEW_IMAGE_SIZE, alt: SITE_NAME, type: "image/jpeg" }],
    locale: "de_DE",
  },
  twitter: { card: "summary_large_image", title, description, images: [ogImage] },
};

export default function LoveTestPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 sm:space-y-8">
      <PageIntro
        eyebrow="Kostenlos, ohne Anmeldung"
        title="Warum gerätst du immer an dieselben?"
      >
        <p>
          Finde in zwei Minuten dein Liebesmuster. Für alle, die suchen, und
          alle, die schon jemanden haben.
        </p>
      </PageIntro>
      <LoveTest />
    </div>
  );
}
