import "server-only";
import { createHmac } from "node:crypto";

export function isSameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Die IP wird nie im Klartext gespeichert, nur als HMAC zur Begrenzung der Anfragen. */
export function hashClientIp(request: Request, secret: string): string | null {
  const ip =
    request.headers.get("x-real-ip") ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  // Ohne IP keine Begrenzung, sonst würden sich alle Besucher ein Kontingent teilen.
  return ip ? hmac(`ip:${ip}`, secret) : null;
}

export function hmac(value: string, secret: string): string {
  return createHmac("sha256", secret).update(value).digest("hex");
}
