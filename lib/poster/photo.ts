import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, get, list, put } from "@vercel/blob";
import { PDFDocument } from "pdf-lib";
import { PHOTO_KEEP_DAYS } from "@/lib/poster/product";

/** Fotos liegen im selben privaten Speicher wie die Bücher, in einem eigenen Ordner. */
const FOLDER = "poster-fotos/";
const PATHNAME = /^poster-fotos\/[0-9a-f-]{36}\.jpg$/;
const MAX_BYTES = 2_500_000;
const LOCAL_ROOT = path.join(process.cwd(), ".next");

function blobConfigured(): boolean {
  return Boolean(process.env.BLOB_STORE_ID?.trim() || process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

const isLocalStore = () => !blobConfigured() && process.env.NODE_ENV === "development";

/** Ohne privaten Speicher bieten wir den Foto-Upload gar nicht erst an. */
export function photoStorageReady(): boolean {
  return blobConfigured() || isLocalStore();
}

/** Prüft die Bilddaten aus dem Browser; `null`, wenn es kein brauchbares JPEG ist. */
export async function decodePosterPhoto(dataUrl: unknown): Promise<Buffer | null> {
  const prefix = "data:image/jpeg;base64,";
  if (typeof dataUrl !== "string" || !dataUrl.startsWith(prefix)) return null;
  if (dataUrl.length > MAX_BYTES * 1.4) return null;
  const bytes = Buffer.from(dataUrl.slice(prefix.length), "base64");
  if (bytes.length < 500 || bytes.length > MAX_BYTES || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  try {
    const image = await (await PDFDocument.create()).embedJpg(bytes);
    return image.width === image.height && image.width >= 300 && image.width <= 2400 ? bytes : null;
  } catch {
    return null;
  }
}

export async function savePosterPhoto(bytes: Buffer): Promise<string> {
  const pathname = `${FOLDER}${randomUUID()}.jpg`;
  if (isLocalStore()) {
    await mkdir(path.join(LOCAL_ROOT, FOLDER), { recursive: true });
    await writeFile(path.join(LOCAL_ROOT, pathname), bytes);
    return pathname;
  }
  const blob = await put(pathname, bytes, { access: "private", contentType: "image/jpeg", addRandomSuffix: false });
  return blob.pathname;
}

export async function readPosterPhoto(pathname: string): Promise<Buffer | null> {
  if (!PATHNAME.test(pathname)) return null;
  if (isLocalStore()) return readFile(path.join(LOCAL_ROOT, pathname)).catch(() => null);
  const blob = await get(pathname, { access: "private" });
  if (blob?.statusCode !== 200) return null;
  return Buffer.from(await new Response(blob.stream).arrayBuffer());
}

/** Löscht Fotos, die älter als die zugesagte Frist sind. */
export async function deleteOldPosterPhotos(): Promise<number> {
  if (!blobConfigured()) return 0;
  const limit = Date.now() - PHOTO_KEEP_DAYS * 24 * 60 * 60 * 1000;
  const old: string[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix: FOLDER, limit: 1000, cursor });
    for (const blob of page.blobs) {
      if (PATHNAME.test(blob.pathname) && blob.uploadedAt.getTime() < limit) old.push(blob.pathname);
    }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  for (let i = 0; i < old.length; i += 100) await del(old.slice(i, i + 100));
  return old.length;
}
