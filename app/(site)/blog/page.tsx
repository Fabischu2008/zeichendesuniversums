import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/PageIntro";
import { BlogCard } from "@/components/BlogCard";
import { SITE_NAME, SOCIAL_PREVIEW_IMAGE, SOCIAL_PREVIEW_IMAGE_SIZE } from "@/lib/brand";
import { absoluteUrl } from "@/lib/site";
import { getPosts } from "@/lib/cms";

const path = "/blog";
const ogImage = absoluteUrl(SOCIAL_PREVIEW_IMAGE);

export const metadata: Metadata = {
  title: "Astrologie Blog: Sternzeichen, Beziehung, Synastrie",
  description:
    "Astrologie-Blog mit klaren Artikeln zu Sternzeichen, Big 3, Synastrie und Beziehungsdynamik - verständlich und alltagstauglich.",
  keywords: [
    "Astrologie Blog",
    "Sternzeichen Bedeutung",
    "Synastrie erklärt",
    "Beziehungsanalyse Astrologie",
    "Big 3 Astrologie",
  ],
  alternates: { canonical: path },
  openGraph: {
    title: `Astrologie Blog: Sternzeichen, Beziehung, Synastrie · ${SITE_NAME}`,
    description:
      "Verständliche Astrologie-Artikel mit klaren nächsten Schritten zu Tools und Guides.",
    url: absoluteUrl(path),
    images: [
      {
        url: ogImage,
        ...SOCIAL_PREVIEW_IMAGE_SIZE,
        alt: SITE_NAME,
        type: "image/jpeg",
      },
    ],
    locale: "de_DE",
  },
  twitter: {
    card: "summary_large_image",
    title: `Astrologie Blog · ${SITE_NAME}`,
    description:
      "Sternzeichen, Big 3 und Beziehungsdynamik ohne Fachchinesisch erklärt.",
    images: [ogImage],
  },
};

export default function BlogPage() {
  const posts = getPosts();
  return (
    <div className="space-y-10">
      <PageIntro
        eyebrow="Blog"
        title="Astrologie, verständlich erklärt"
        image={{
          src: "/images/freebie_hintergrund.jpg",
          alt: "Tierkreis über einer Berglandschaft",
        }}
      >
        <p>
          Artikel zu Sternzeichen, Horoskop und Beziehung. Du willst gleich
          rechnen? Hier geht es zum{" "}
          <Link href="/geburtshoroskop-erstellen">Geburtshoroskop</Link> und zur{" "}
          <Link href="/beziehung">Paaranalyse</Link>.
        </p>
      </PageIntro>

      <div className="grid gap-6 sm:grid-cols-2">
        {posts.map((p) => (
          <BlogCard key={p.slug} post={p} />
        ))}
      </div>

      <section className="rounded-3xl border border-gold/45 bg-night p-6 text-white sm:p-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Nächster Schritt
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            Von Inspiration zu Klarheit
          </h2>
          <p className="mt-2 text-sm leading-6 text-white/85">
            Wenn dir die Artikel helfen, mach den nächsten Schritt direkt im passenden
            Format: kostenloser Guide für den Einstieg oder Tool-Analyse für mehr Tiefe.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Link
              href="/freebie-auswahl"
              className="group inline-flex h-12 items-center justify-center rounded-full bg-gold px-5 text-sm font-semibold text-night transition hover:-translate-y-0.5 hover:bg-gold-bright"
            >
              Kostenlos mit Guides starten
              <span aria-hidden className="ml-2 transition group-hover:translate-x-0.5">
                →
              </span>
            </Link>
            <Link
              href="/tools"
              className="group inline-flex h-12 items-center justify-center rounded-full border border-white/35 px-5 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-white/10"
            >
              Direkt zu den Tools
              <span aria-hidden className="ml-2 transition group-hover:translate-x-0.5">
                →
              </span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

