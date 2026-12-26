import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { MIN_FORM_AGE_MS } from "@/lib/api-types";

/**
 * Signierter Zeitstempel. Er belegt, dass das Formular tatsächlich geladen wurde und
 * nicht in Sekundenbruchteilen von einem Skript abgeschickt wird.
 */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

const sign = (issuedAt: string, secret: string) =>
  createHmac("sha256", secret).update(`form-token:${issuedAt}`).digest();

export function createFormToken(secret: string, now = Date.now()): string {
  const issuedAt = String(now);
  return `${issuedAt}.${sign(issuedAt, secret).toString("base64url")}`;
}

export function isValidFormToken(token: string, secret: string, now = Date.now()): boolean {
  const [issuedAt, signature] = token.split(".");
  if (!issuedAt || !signature) return false;

  const actual = Buffer.from(signature, "base64url");
  const expected = sign(issuedAt, secret);
  if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) return false;

  const age = now - Number(issuedAt);
  return age >= MIN_FORM_AGE_MS && age <= MAX_AGE_MS;
}
