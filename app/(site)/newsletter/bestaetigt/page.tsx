import type { Metadata } from "next";
import Link from "next/link";
import { btnPrimary, nightCard } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Anmeldung bestätigen",
  robots: { index: false, follow: false },
};

const TEXTS = {
  ok: ["Du bist dabei", "Ab jetzt bekommst du Neuigkeiten zu deinem Sternzeichen. Abmelden kannst du dich jederzeit."],
  abgelaufen: ["Der Link ist abgelaufen", "Lass dir dein Horoskop einfach noch einmal schicken. Dann bekommst du einen neuen Link."],
  fehler: ["Das hat gerade nicht geklappt", "Bitte klick in ein paar Minuten noch einmal auf den Link in der E-Mail."],
} as const;

export default async function NewsletterConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const [title, text] = TEXTS[status === "abgelaufen" || status === "fehler" ? status : "ok"];
  return (
    <section className={`${nightCard} mx-auto max-w-2xl text-center`}>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 text-base leading-7 text-white/85">{text}</p>
      <Link href="/2027" className={`${btnPrimary} mt-6`}>
        Mein Wort für 2027 lesen
      </Link>
    </section>
  );
}
