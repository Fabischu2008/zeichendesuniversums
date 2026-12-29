/** Gut sichtbarer Weg zurück zu den ausgefüllten Eingaben. */
export function ChangeInputButton({
  onClick,
  onNight = false,
  children = "Eingaben ändern",
}: {
  onClick: () => void;
  onNight?: boolean;
  children?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-12 items-center gap-2 rounded-full border px-5 text-base font-semibold outline-none transition focus-visible:ring-2 focus-visible:ring-gold/70 ${
        onNight ? "border-gold/60 bg-night/60 text-white hover:border-gold" : "border-night/25 bg-white text-night hover:border-night/50"
      }`}
    >
      <span aria-hidden>←</span>
      {children}
    </button>
  );
}
