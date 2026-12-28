import { NextResponse } from "next/server";
import tzLookup from "tz-lookup";
import { DateTime } from "luxon";
import { buildHumanDesignResult } from "@/lib/tools/human-design";

type LocationInput = {
  name: string;
  lat: number;
  lon: number;
  countryCode?: string;
};

function isFiniteNumber(x: unknown): x is number {
  return typeof x === "number" && Number.isFinite(x);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => null)) as
      | {
          date?: unknown;
          time?: unknown;
          location?: unknown;
          clock?: unknown;
        }
      | null;

    const date = typeof body?.date === "string" ? body.date : "";
    const time = typeof body?.time === "string" ? body.time : "";
    const location = (body?.location ?? null) as LocationInput | null;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ message: "Ungültiges Datum." }, { status: 400 });
    }
    if (!/^\d{2}:\d{2}$/.test(time)) {
      return NextResponse.json({ message: "Ungültige Zeit." }, { status: 400 });
    }
    if (
      !location ||
      typeof location.name !== "string" ||
      !isFiniteNumber(location.lat) ||
      !isFiniteNumber(location.lon)
    ) {
      return NextResponse.json({ message: "Ungültiger Ort." }, { status: 400 });
    }

    const tz = tzLookup(location.lat, location.lon);
    const parsed = DateTime.fromISO(`${date}T${time}`, { zone: tz });
    if (!parsed.isValid) {
      return NextResponse.json(
        { message: "Zeit konnte nicht verarbeitet werden." },
        { status: 400 },
      );
    }

    // Bei der Umstellung auf Winterzeit gibt es eine Stunde doppelt. Frühere
    // Uhrzeit = Sommerzeit, spätere = Winterzeit. Ohne Wahl gilt Winterzeit.
    const options = parsed
      .getPossibleOffsets()
      .sort((a, b) => a.toMillis() - b.toMillis());
    const ambiguous = options.length > 1;
    const clock = body?.clock === "summer" ? "summer" : "winter";
    const local = ambiguous
      ? options[clock === "summer" ? 0 : options.length - 1]!
      : parsed;

    const utc = local.toUTC();
    const utcIso = utc.toISO();
    if (!utcIso) {
      return NextResponse.json(
        { message: "UTC-Konvertierung fehlgeschlagen." },
        { status: 400 },
      );
    }
    const dateUtc = new Date(utcIso);

    const result = buildHumanDesignResult({ dateUtc });

    return NextResponse.json({
      ok: true,
      result,
      meta: {
        tz,
        utc: utcIso,
        place: location.name,
        doubledHour: ambiguous ? clock : null,
      },
    });
  } catch (e) {
    const message =
      e instanceof Error ? e.message : "Unbekannter Serverfehler.";
    return NextResponse.json(
      { message: `Serverfehler bei Human Design: ${message}` },
      { status: 500 },
    );
  }
}
