import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  outputFileTracingIncludes: {
    "/*": ["./private/books/**/*", "./lib/book-closing/*.pdf", "./private/poster/*"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    // 65 für Hero/LCP, 55 für dekorative Bilder unter dem Fold.
    qualities: [55, 60, 65, 75],
  },
  async redirects() {
    return [
      {
        source: "/success-freebie",
        destination: "/freebie/download",
        permanent: true,
      },
      // Interner Entwurf, nicht für Besucher gedacht.
      { source: "/dashboard-prototype", destination: "/", permanent: false },
      {
        source: "/start",
        destination: "/",
        permanent: true,
      },
      // Das Beziehungs-Freebie gibt es nicht mehr. Alte Links führen zum Liebes-Test.
      ...[
        "/partnerschaft",
        "/partnerschaft/download",
        "/beziehung",
        "/freebie_beziehung",
        "/freebie_beziehung/download",
        "/downloads/Partnerschaft_Freebie.pdf",
      ].map((source) => ({
        source,
        destination: "/liebes-test",
        permanent: false,
      })),
      { source: "/freebie-auswahl", destination: "/freebie", permanent: false },
      {
        source: "/test",
        destination: "/",
        permanent: true,
      },
      // Readings und Shop-Liste gibt es zurzeit nicht, das Buch ist das einzige Angebot.
      // Bewusst nicht permanent, falls sie zurückkommen.
      {
        source: "/buch",
        has: [
          {
            type: "query",
            key: "zeichen",
            value:
              "(?<sign>widder|stier|zwillinge|krebs|loewe|jungfrau|waage|skorpion|schuetze|steinbock|wassermann|fische)",
          },
        ],
        destination: "/buch/:sign",
        permanent: false,
      },
      { source: "/reading/:path*", destination: "/buch", permanent: false },
      {
        source: "/shop/coaching-einfluss",
        destination: "/",
        permanent: true,
      },
      { source: "/shop/:path*", destination: "/buch", permanent: false },
      {
        source: "/tools/stone-finder",
        destination: "/tools",
        permanent: true,
      },
      {
        source: "/coaching",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      // Browser & Crawler fragen oft /favicon.ico — ohne Datei bleibt ein alter Cache/404.
      { source: "/favicon.ico", destination: "/favicon.jpg" },
    ];
  },
};

export default nextConfig;
