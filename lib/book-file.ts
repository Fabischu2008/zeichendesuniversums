import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { BlobNotFoundError, get, head, list } from "@vercel/blob";
import { PDFDocument } from "pdf-lib";
import { SIGN_BOOK_PAGES, signBookById } from "@/lib/sign-books";

/**
 * Bezahlte Bücher liegen in einem privaten Vercel-Blob-Speicher (lokal unter
 * private/books) und sind nur über den signierten Download-Link erreichbar.
 */
type BookFile = { file: string; downloadName: string; fallbackUrl: string };

function bookFileFor(productId: string): BookFile {
  const signBook = signBookById(productId);
  if (signBook) {
    return { file: signBook.file, downloadName: signBook.file, fallbackUrl: "" };
  }
  return {
    file: "sternzeichen-in-balance.pdf",
    downloadName: "Dein-Sternzeichen-in-Balance.pdf",
    fallbackUrl: process.env.BOOK_PDF_URL?.trim() ?? "",
  };
}

export function bookDownloadName(productId: string): string {
  return bookFileFor(productId).downloadName;
}

function localPath(file: string): string {
  return path.join(process.cwd(), "private/books", file);
}

/** Sobald ein Vercel-Blob-Speicher mit dem Projekt verbunden ist, setzt Vercel diese Werte. */
function blobConfigured(): boolean {
  return Boolean(
    process.env.BLOB_STORE_ID?.trim() || process.env.BLOB_READ_WRITE_TOKEN?.trim(),
  );
}

const knownPathnames = new Map<string, string>();

/**
 * Sucht ein Buch im privaten Blob-Speicher. Der Dateiname darf einen Ordner
 * oder ein Suffix haben, damit ein Upload im Dashboard immer passt.
 */
async function findInBlob(file: string): Promise<string | null> {
  if (!blobConfigured()) return null;
  const known = knownPathnames.get(file);
  if (known) return known;
  // Neue Fassung (-v2) zuerst, sonst der übliche Name. `head` zählt bei Vercel
  // als günstige Abfrage, `list` nicht.
  for (const name of [file.replace(/\.pdf$/, "-v2.pdf"), file]) {
    try {
      const found = await head(name, { abortSignal: AbortSignal.timeout(8000) });
      if (found.size > 0) {
        knownPathnames.set(file, found.pathname);
        return found.pathname;
      }
    } catch (e) {
      if (!(e instanceof BlobNotFoundError)) console.error("[book-file] blob head", e);
    }
  }
  try {
    const { blobs } = await list({
      limit: 1000,
      abortSignal: AbortSignal.timeout(8000),
    });
    const stem = file.replace(/\.pdf$/, "").toLowerCase();
    const match = blobs
      .filter((b) => {
        const name = b.pathname.split("/").pop()?.toLowerCase() ?? "";
        return (
          b.size > 0 &&
          name.endsWith(".pdf") &&
          name.includes(stem) &&
          !name.includes("leseprobe")
        );
      })
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime())[0];
    if (!match) return null;
    knownPathnames.set(file, match.pathname);
    return match.pathname;
  } catch (e) {
    console.error("[book-file] blob list", e);
    return null;
  }
}

export async function bookFileExists(productId: string): Promise<boolean> {
  const { file, fallbackUrl } = bookFileFor(productId);
  if (existsSync(localPath(file))) return true;
  if (fallbackUrl.startsWith("http")) return true;
  return (await findInBlob(file)) !== null;
}

type BookPdf = { ok: true; buffer: Buffer } | { ok: false; message: string };

export async function readBookPdf(productId: string): Promise<BookPdf> {
  const book = await readStoredPdf(productId);
  const signBook = signBookById(productId);
  if (!book.ok || !signBook) return book;
  return { ok: true, buffer: await withClosingPage(book.buffer, signBook.file) };
}

/**
 * Tauscht die letzte Seite gegen die aktuelle Fassung aus lib/book-closing. So
 * lässt sich der Schlusshinweis ändern, ohne die Bücher neu hochzuladen. Geht
 * dabei etwas schief, bekommt der Käufer das Buch unverändert.
 */
async function withClosingPage(buffer: Buffer, file: string): Promise<Buffer> {
  try {
    const [book, closing] = await Promise.all([
      PDFDocument.load(buffer, { updateMetadata: false }),
      readFile(path.join(process.cwd(), "lib/book-closing", file)).then((b) =>
        PDFDocument.load(b),
      ),
    ]);
    const last = book.getPageCount() - 1;
    if (last !== SIGN_BOOK_PAGES - 1) return buffer;
    const [page] = await book.copyPages(closing, [0]);
    book.removePage(last);
    book.addPage(page);
    return Buffer.from(await book.save());
  } catch (e) {
    console.error("[book-file] Schlussseite", file, e);
    return buffer;
  }
}

async function readStoredPdf(productId: string): Promise<BookPdf> {
  const { file, fallbackUrl } = bookFileFor(productId);

  if (existsSync(localPath(file))) {
    try {
      const buffer = await readFile(localPath(file));
      if (buffer.byteLength > 0) return { ok: true, buffer };
      return { ok: false, message: "Buchdatei ist leer." };
    } catch (e) {
      console.error("[book-file] read local", e);
      return { ok: false, message: "Buchdatei konnte nicht gelesen werden." };
    }
  }

  const pathname = await findInBlob(file);
  if (pathname) {
    try {
      const blob = await get(pathname, { access: "private" });
      if (blob?.statusCode === 200) {
        const buffer = Buffer.from(await new Response(blob.stream).arrayBuffer());
        if (buffer.byteLength > 0) return { ok: true, buffer };
      }
      console.error("[book-file] blob leer oder nicht gefunden", pathname);
    } catch (e) {
      console.error("[book-file] blob get", e);
    }
    knownPathnames.delete(file);
  }

  if (fallbackUrl.startsWith("http")) {
    try {
      const res = await fetch(fallbackUrl, { cache: "no-store" });
      if (res.ok) {
        const buffer = Buffer.from(await res.arrayBuffer());
        if (buffer.byteLength > 0) return { ok: true, buffer };
      }
    } catch (e) {
      console.error("[book-file] fetch BOOK_PDF_URL", e);
    }
  }
  return { ok: false, message: `Buchdatei fehlt: ${file}` };
}
