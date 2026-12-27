import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { BlobNotFoundError, get, head, list } from "@vercel/blob";

/** Liegt außerhalb von /public – nur über den signierten Download-Link erreichbar. */
export const BOOK_BALANCE_RELATIVE_PATH =
  "private/books/sternzeichen-in-balance.pdf";

export const BOOK_BALANCE_DOWNLOAD_NAME = "Dein-Sternzeichen-in-Balance.pdf";

export function getBookBalanceAbsolutePath(): string {
  return path.join(process.cwd(), BOOK_BALANCE_RELATIVE_PATH);
}

function bookPdfUrl(): string {
  return process.env.BOOK_PDF_URL?.trim() ?? "";
}

/** Sobald ein Vercel-Blob-Speicher mit dem Projekt verbunden ist, setzt Vercel diese Werte. */
function blobConfigured(): boolean {
  return Boolean(
    process.env.BLOB_STORE_ID?.trim() || process.env.BLOB_READ_WRITE_TOKEN?.trim(),
  );
}

const BOOK_BLOB_PATHNAME = "sternzeichen-in-balance.pdf";

let knownBlobPathname: string | null = null;

/**
 * Sucht das Buch im privaten Blob-Speicher. Der Dateiname darf einen Ordner
 * oder ein Zufalls-Suffix haben, damit ein Upload im Dashboard immer passt.
 */
async function findBookInBlob(): Promise<string | null> {
  if (!blobConfigured()) return null;
  if (knownBlobPathname) return knownBlobPathname;
  // Üblicher Name zuerst: `head` zählt bei Vercel als günstige Abfrage, `list` nicht.
  try {
    const found = await head(BOOK_BLOB_PATHNAME, {
      abortSignal: AbortSignal.timeout(8000),
    });
    if (found.size > 0) {
      knownBlobPathname = found.pathname;
      return knownBlobPathname;
    }
  } catch (e) {
    if (!(e instanceof BlobNotFoundError)) console.error("[book-file] blob head", e);
  }
  try {
    const { blobs } = await list({
      limit: 1000,
      abortSignal: AbortSignal.timeout(8000),
    });
    const match = blobs
      .filter((b) => /sternzeichen-in-balance[^/]*\.pdf$/i.test(b.pathname))
      .filter((b) => !/leseprobe/i.test(b.pathname) && b.size > 0)
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];
    knownBlobPathname = match?.pathname ?? null;
    return knownBlobPathname;
  } catch (e) {
    console.error("[book-file] blob list", e);
    return null;
  }
}

export async function bookBalanceFileExists(): Promise<boolean> {
  if (existsSync(getBookBalanceAbsolutePath())) return true;
  if (bookPdfUrl().startsWith("http")) return true;
  return (await findBookInBlob()) !== null;
}

export async function readBookBalancePdf(): Promise<
  | { ok: true; buffer: Buffer }
  | { ok: false; message: string }
> {
  const local = getBookBalanceAbsolutePath();
  if (existsSync(local)) {
    try {
      const buffer = await readFile(local);
      if (buffer.byteLength === 0) {
        return { ok: false, message: "Buchdatei ist leer." };
      }
      return { ok: true, buffer };
    } catch (e) {
      console.error("[book-file] read local", e);
      return { ok: false, message: "Buchdatei konnte nicht gelesen werden." };
    }
  }

  const blobPathname = await findBookInBlob();
  if (blobPathname) {
    try {
      const file = await get(blobPathname, { access: "private" });
      if (file?.statusCode === 200) {
        const buffer = Buffer.from(await new Response(file.stream).arrayBuffer());
        if (buffer.byteLength > 0) return { ok: true, buffer };
      }
      console.error("[book-file] blob leer oder nicht gefunden", blobPathname);
    } catch (e) {
      console.error("[book-file] blob get", e);
    }
    knownBlobPathname = null;
  }

  const url = bookPdfUrl();
  if (!url.startsWith("http")) {
    return {
      ok: false,
      message:
        "Buchdatei fehlt (Blob-Speicher, private/books/sternzeichen-in-balance.pdf oder BOOK_PDF_URL).",
    };
  }

  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      return { ok: false, message: "Buchdatei unter BOOK_PDF_URL nicht erreichbar." };
    }
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength === 0) {
      return { ok: false, message: "Buchdatei unter BOOK_PDF_URL ist leer." };
    }
    return { ok: true, buffer };
  } catch (e) {
    console.error("[book-file] fetch BOOK_PDF_URL", e);
    return { ok: false, message: "Buchdatei unter BOOK_PDF_URL nicht erreichbar." };
  }
}
