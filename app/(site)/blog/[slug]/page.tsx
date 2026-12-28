import Link from "next/link";
import type { Metadata } from "next";
import { PageIntro } from "@/components/PageIntro";
import { notFound } from "next/navigation";
import { CTA } from "@/components/CTA";
import { JsonLd } from "@/components/JsonLd";
import { VollreportCoachingCta } from "@/components/VollreportCoachingCta";
import { RichText } from "@/components/RichText";
import {
  getPostBySlug,
  type PostAccent,
  type PostFooterCta,
} from "@/lib/cms";
import {
  SITE_NAME,
  SOCIAL_PREVIEW_IMAGE,
  SOCIAL_PREVIEW_IMAGE_SIZE,
} from "@/lib/brand";
import { formatPostDate } from "@/lib/format-date";
import { absoluteUrl } from "@/lib/site";

const DEFAULT_POST_FOOTER_CTA: PostFooterCta = {
  title: "Hol dir den kostenlosen Guide",
  description:
    "Wenn dir der Artikel geholfen hat: Der Guide ist der schnellste Start für Klarheit.",
  cta: { label: "Kostenloser Guide", href: "/freebie" },
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Artikel" };
  const url = absoluteUrl(`/blog/${post.slug}`);
  const ogImageUrl = post.coverImage
    ? absoluteUrl(post.coverImage)
    : absoluteUrl(SOCIAL_PREVIEW_IMAGE);
  const ogImageType = ogImageUrl.toLowerCase().includes(".png")
    ? "image/png"
    : "image/jpeg";
  return {
    title: post.seoTitle,
    description: post.metaDescription,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: post.seoTitle,
      description: post.metaDescription,
      url,
      images: [
        {
          url: ogImageUrl,
          ...SOCIAL_PREVIEW_IMAGE_SIZE,
          alt: post.coverAlt ?? post.title,
          type: ogImageType,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: post.seoTitle,
      description: post.metaDescription,
      images: [ogImageUrl],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const accent: PostAccent = post.accent ?? "violet";
  const url = absoluteUrl(`/blog/${post.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.metaDescription,
    url,
    inLanguage: "de-DE",
    keywords: post.keywords.join(", "),
    image: post.coverImage ? absoluteUrl(post.coverImage) : undefined,
    author: { "@type": "Organization", name: SITE_NAME, url: absoluteUrl("/") },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: absoluteUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/images/logo-eye-inline.png"),
      },
    },
    ...(post.publishedAt ? { datePublished: post.publishedAt } : {}),
    ...(post.updatedAt ?? post.publishedAt
      ? { dateModified: post.updatedAt ?? post.publishedAt }
      : {}),
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isPartOf: {
      "@type": "Blog",
      name: SITE_NAME,
      url: absoluteUrl("/blog"),
    },
  };

  return (
    <article className="mx-auto max-w-3xl space-y-10">
      <JsonLd id={`jsonld-post-${post.slug}`} data={jsonLd} />

      <PageIntro
        back={{ href: "/blog", label: "Alle Artikel" }}
        eyebrow="Artikel"
        title={post.title}
        image={
          post.coverImage
            ? { src: post.coverImage, alt: post.coverAlt ?? post.title }
            : undefined
        }
      >
        <p>{post.metaDescription}</p>
      </PageIntro>

      {post.publishedAt ? (
        <p className="text-sm text-black/65 dark:text-white/55">
          Veröffentlicht am{" "}
          <time dateTime={post.publishedAt}>
            {formatPostDate(post.publishedAt)}
          </time>
          {post.updatedAt && post.updatedAt !== post.publishedAt ? (
            <>
              {" · aktualisiert am "}
              <time dateTime={post.updatedAt}>
                {formatPostDate(post.updatedAt)}
              </time>
            </>
          ) : null}
        </p>
      ) : null}

      <div className="rounded-[1.75rem] border border-black/10 bg-white/70 px-5 py-8 shadow-sm dark:border-white/10 dark:bg-white/[0.04] sm:px-9 sm:py-10">
        <RichText
          content={post.content}
          variant="article"
          accent={accent}
        />
      </div>

      <CTA {...(post.footerCta ?? DEFAULT_POST_FOOTER_CTA)} />

      <VollreportCoachingCta context="blog" />

      <Link
        href="/blog"
        className="inline-flex text-sm font-medium text-black underline-offset-4 hover:underline dark:text-white"
      >
        ← Zurück zum Blog
      </Link>
    </article>
  );
}
