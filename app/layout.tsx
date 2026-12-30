import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { BackTrail } from "@/components/BackTrail";
import { SeoJsonLd } from "@/components/SeoJsonLd";
import { SiteAnalytics } from "@/components/SiteAnalytics";
import {
  FAVICON_QUERY,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SEO_KEYWORDS,
  SOCIAL_PREVIEW_IMAGE,
  SOCIAL_PREVIEW_IMAGE_SIZE,
  THEME_COLOR,
} from "@/lib/brand";
import { normalizeGoogleSiteVerificationToken } from "@/lib/google-site-verification";
import { absoluteUrl, getSiteUrl } from "@/lib/site";

const googleSiteVerificationRaw =
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION?.trim();
const googleSiteVerification = googleSiteVerificationRaw
  ? normalizeGoogleSiteVerificationToken(googleSiteVerificationRaw)
  : "";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

/** Überschriften in der Schrift des Buchs (TeX Gyre Pagella, GUST Font License). */
const pagella = localFont({
  variable: "--font-pagella",
  src: [
    { path: "./fonts/pagella-regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/pagella-bold.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: THEME_COLOR,
};

export const metadata: Metadata = {
  title: {
    default: SITE_NAME,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [...SITE_SEO_KEYWORDS],
  metadataBase: new URL(getSiteUrl()),
  alternates: {
    canonical: "/",
  },
  ...(googleSiteVerification.length > 0
    ? {
        verification: {
          google: googleSiteVerification,
        },
      }
    : {}),
  icons: {
    icon: [
      {
        url: `/favicon.svg?${FAVICON_QUERY}`,
        type: "image/svg+xml",
        sizes: "any",
      },
      {
        url: `/favicon.jpg?${FAVICON_QUERY}`,
        type: "image/jpeg",
        sizes: "512x512",
      },
    ],
    apple: [
      {
        url: `/favicon.jpg?${FAVICON_QUERY}`,
        type: "image/jpeg",
        sizes: "180x180",
      },
    ],
    shortcut: [`/favicon.svg?${FAVICON_QUERY}`],
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: absoluteUrl("/"),
    locale: "de_DE",
    images: [
      {
        url: absoluteUrl(SOCIAL_PREVIEW_IMAGE),
        ...SOCIAL_PREVIEW_IMAGE_SIZE,
        alt: SITE_NAME,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [absoluteUrl(SOCIAL_PREVIEW_IMAGE)],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" style={{ colorScheme: "light" }}>
      <body className={`${geistSans.variable} ${pagella.variable} antialiased`}>
        <SeoJsonLd />
        <BackTrail />
        <div className="min-h-dvh bg-background text-foreground">{children}</div>
        <SiteAnalytics />
      </body>
    </html>
  );
}
