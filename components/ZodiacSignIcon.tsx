import { isZodiacSign, publicZodiacSvgPath } from "@/lib/astro/signs";

type Props = {
  sign: string;
  className?: string;
  /** Tailwind size classes for the wrapper, default h-10 w-10 */
  sizeClassName?: string;
};

export function ZodiacSignIcon({
  sign,
  className,
  sizeClassName = "h-10 w-10",
}: Props) {
  if (!isZodiacSign(sign)) return null;
  // Die SVG-Dateien sind bunt (Gelb ist auf Creme kaum lesbar). Als Maske
  // bekommen alle Zeichen dieselbe Markenfarbe.
  const mask = `url("${publicZodiacSvgPath(sign)}") center / contain no-repeat`;
  return (
    <div
      aria-hidden
      className={`shrink-0 bg-gold-ink ${sizeClassName} ${className ?? ""}`}
      style={{ mask, WebkitMask: mask }}
    />
  );
}
