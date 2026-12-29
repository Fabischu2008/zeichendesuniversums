"use client";

import { useId, useState } from "react";

const MONTHS = [
  "Januar",
  "Februar",
  "März",
  "April",
  "Mai",
  "Juni",
  "Juli",
  "August",
  "September",
  "Oktober",
  "November",
  "Dezember",
];

const ARROW = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%23b8892b' stroke-width='2'%3E%3Cpath d='m1 1 5 5 5-5'/%3E%3C/svg%3E\")",
  backgroundPosition: "right 0.6rem center",
  backgroundSize: "0.7rem",
};

type Parts = { day: string; month: string; year: string };

function toParts(value: string): Parts {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? { year: m[1], month: String(Number(m[2])), day: String(Number(m[3])) } : { day: "", month: "", year: "" };
}

/** Fertiges Datum als JJJJ-MM-TT, sonst leer; `problem` nur, wenn alles ausgefüllt ist und nicht stimmt. */
function check({ day, month, year }: Parts): { iso: string; problem: string | null } {
  if (!day || !month || year.length !== 4) return { iso: "", problem: null };
  const [d, m, y] = [Number(day), Number(month), Number(year)];
  if (y < 1900) return { iso: "", problem: "Bitte prüfe das Jahr." };
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCMonth() !== m - 1) return { iso: "", problem: `Der ${MONTHS[m - 1]} ${y} hat keinen ${d}. Tag.` };
  if (date.getTime() > Date.now()) return { iso: "", problem: "Das Datum liegt in der Zukunft." };
  return { iso: date.toISOString().slice(0, 10), problem: null };
}

/**
 * Datum mit getrennter Auswahl für Tag, Monat und Jahr. Bewusst ohne `type="date"`:
 * Die eingebauten Kalender sind je nach Gerät für Geburtsdaten kaum bedienbar.
 */
export function DateField({
  label,
  value,
  onChange,
  fieldClassName,
  labelClassName,
  id,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  fieldClassName: string;
  labelClassName: string;
  id?: string;
}) {
  const labelId = useId();
  const [parts, setParts] = useState(() => toParts(value));
  // Zuletzt gemeldeter Wert: Weicht `value` ab, kam die Änderung von außen (Zurücksetzen, gemerkte Eingaben).
  const [known, setKnown] = useState(value);
  if (value !== known) {
    setKnown(value);
    setParts(toParts(value));
  }

  const { problem } = check(parts);
  const update = (change: Partial<Parts>) => {
    const next = { ...parts, ...change };
    const { iso } = check(next);
    setParts(next);
    setKnown(iso);
    if (iso !== value) onChange(iso);
  };
  const field = `${fieldClassName} px-3!`;
  const select = `${field} appearance-none bg-no-repeat pr-6!`;

  return (
    <div role="group" aria-labelledby={labelId} className="min-w-0">
      <span id={labelId} className={labelClassName}>
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        <select
          id={id}
          aria-label="Tag"
          value={parts.day}
          onChange={(e) => update({ day: e.target.value })}
          className={`${select} w-18! flex-none`}
          style={ARROW}
        >
          <option value="">Tag</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1}.
            </option>
          ))}
        </select>
        <select
          aria-label="Monat"
          value={parts.month}
          onChange={(e) => update({ month: e.target.value })}
          className={`${select} w-auto! flex-[3_1_8.25rem]`}
          style={ARROW}
        >
          <option value="">Monat</option>
          {MONTHS.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
        <input
          aria-label="Jahr"
          value={parts.year}
          onChange={(e) => update({ year: e.target.value.replace(/\D/g, "").slice(0, 4) })}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Jahr"
          className={`${field} w-auto! flex-[1_1_5rem]`}
        />
      </div>
      {problem ? (
        <p role="alert" className="mt-2 text-base text-red-400">
          {problem}
        </p>
      ) : null}
    </div>
  );
}
