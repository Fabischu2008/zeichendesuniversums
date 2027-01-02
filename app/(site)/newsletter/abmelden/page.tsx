import type { Metadata } from "next";
import { LEGAL_PROVIDER } from "@/lib/legal";
import { btnPrimary, nightCard } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Newsletter abmelden",
  robots: { index: false, follow: false },
};

export default async function UnsubscribePage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; status?: string }>;
}) {
  const { token = "", status } = await searchParams;
  const ask = !status && token;
  const [title, text] =
    status === "ok"
      ? ["Du bist abgemeldet", "Du bekommst keine Neuigkeiten mehr per E-Mail. Danke, dass du dabei warst."]
      : ask
        ? ["Möchtest du dich abmelden?", "Ein Klick genügt, dann bekommst du keine Neuigkeiten mehr."]
        : ["Das hat nicht geklappt", `Schreib kurz an ${LEGAL_PROVIDER.email}, dann melden wir dich von Hand ab.`];
  return (
    <section className={`${nightCard} mx-auto max-w-2xl text-center`}>
      <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-3 break-words text-base leading-7 text-white/85">{text}</p>
      {ask ? (
        <form method="post" action={`/api/email/abmelden?token=${encodeURIComponent(token)}`}>
          <button type="submit" className={`${btnPrimary} mt-6`}>
            Ja, abmelden
          </button>
        </form>
      ) : null}
    </section>
  );
}
