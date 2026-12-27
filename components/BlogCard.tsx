import Image from "next/image";
import Link from "next/link";
import type { Post } from "@/lib/cms";
import { formatPostDate } from "@/lib/format-date";

export function BlogCard({ post }: { post: Post }) {
  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-gold-ink/20 bg-white transition hover:-translate-y-0.5 hover:border-gold hover:shadow-md"
    >
      {post.coverImage ? (
        <Link
          href={`/blog/${post.slug}`}
          className="relative aspect-[2.1/1] w-full shrink-0 overflow-hidden"
        >
          <Image
            src={post.coverImage}
            alt={post.coverAlt ?? post.title}
            fill
            className="object-cover transition duration-300 group-hover:scale-[1.03]"
            sizes="(max-width: 640px) 100vw, 50vw"
          />
          <div
            className="absolute inset-0 bg-[#43306b] mix-blend-color"
            aria-hidden
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-night/60 to-transparent opacity-60 transition group-hover:opacity-80"
            aria-hidden
          />
        </Link>
      ) : null}

      <div className="flex flex-1 flex-col p-6">
        {post.publishedAt ? (
          <time
            dateTime={post.publishedAt}
            className="mb-2 text-xs font-medium text-black/65 dark:text-white/50"
          >
            {formatPostDate(post.publishedAt)}
          </time>
        ) : null}
        <h3 className="text-lg font-semibold leading-snug tracking-tight">
          {post.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-black/70 dark:text-white/70">
          {post.metaDescription}
        </p>
        <div className="mt-6 flex flex-1 flex-wrap items-end justify-between gap-3">
          <Link
            href={`/blog/${post.slug}`}
            className="inline-flex items-center gap-1 text-sm font-semibold text-violet-800 hover:text-violet-950 dark:text-violet-200 dark:hover:text-white"
          >
            Artikel lesen
            <span aria-hidden className="transition group-hover:translate-x-0.5">
              →
            </span>
          </Link>
          <div className="hidden gap-2 sm:flex">
            {post.keywords.slice(0, 2).map((k) => (
              <span
                key={k}
                className="rounded-full bg-black/5 px-3 py-1 text-xs text-black/65 dark:bg-white/10 dark:text-white/70"
              >
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
