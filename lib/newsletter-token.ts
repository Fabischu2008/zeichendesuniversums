import { createHmac, timingSafeEqual } from "node:crypto";
import { getSecret } from "@/lib/profile-access-token";

const SCOPE = "zd-newsletter-confirm-v1";
const VALID_DAYS = 30;

function sign(payload: string): string {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
}

/** Signierter Bestätigungslink (Double-Opt-in), damit niemand fremde Adressen einträgt. */
export function createNewsletterToken(email: string): string {
  const exp = Math.floor(Date.now() / 1000) + VALID_DAYS * 86400;
  const payload = JSON.stringify({ s: SCOPE, e: email, exp });
  return `${Buffer.from(payload, "utf8").toString("base64url")}.${sign(payload)}`;
}

export function readNewsletterToken(token: string): string | null {
  const [payloadB64, sig, rest] = token.split(".");
  if (!payloadB64 || !sig || rest !== undefined) return null;
  const payload = Buffer.from(payloadB64, "base64url").toString("utf8");
  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(sign(payload), "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(payload) as { s?: string; e?: string; exp?: number };
    if (data.s !== SCOPE || typeof data.e !== "string") return null;
    if (typeof data.exp !== "number" || data.exp * 1000 < Date.now()) return null;
    return data.e;
  } catch {
    return null;
  }
}
