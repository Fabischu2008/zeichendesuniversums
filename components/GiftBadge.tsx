/** Kleiner goldener Hinweis, für welchen Anlass das Poster passt. */
export function GiftBadge({ children }: { children: string }) {
  return (
    <p className="inline-flex items-center gap-2 rounded-full bg-gold px-4 py-1.5 text-sm font-bold text-night">
      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden>
        <path d="M12 21s-8.5-5.2-8.5-11.4A4.9 4.9 0 0 1 12 6.4a4.9 4.9 0 0 1 8.5 3.2C20.5 15.8 12 21 12 21Z" />
      </svg>
      {children}
    </p>
  );
}
