"use client";

import Link from "next/link";
import { useEffect, useId, useState } from "react";

type NavItem = { href: string; label: string };

export default function MobileNav({ nav }: { nav: NavItem[] }) {
  const [open, setOpen] = useState(false);
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="mobile-nav"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center justify-center rounded-full border border-gold/50 px-4 text-sm font-medium text-gold hover:bg-white/10"
      >
        Menü
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          id="mobile-nav"
          className="fixed inset-0 z-50"
        >
          <div
            className="absolute inset-0 bg-night/60 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          <div className="absolute right-3 top-3 w-[calc(100%-1.5rem)] max-w-sm rounded-3xl border border-gold/45 bg-night p-4 text-white shadow-lg">
            <div className="flex items-center justify-between">
              <p id={titleId} className="px-3 text-sm font-semibold text-gold">
                Menü
              </p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/35 px-4 text-sm font-medium text-white hover:bg-white/10"
              >
                Schließen
              </button>
            </div>

            <nav className="mt-4 grid gap-2">
              {nav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-2xl px-3 py-3 text-base font-medium text-white hover:bg-white/10 hover:text-gold"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
    </div>
  );
}

