import type { FieldErrors } from "./lead-schema";

export type LeadErrorCode =
  | "invalid"
  | "spam"
  | "token"
  | "duplicate"
  | "rate_limited"
  | "unavailable"
  | "network";

export type LeadResponse =
  | { ok: true }
  | { ok: false; code: LeadErrorCode; message: string; fieldErrors?: FieldErrors };

export const MIN_FORM_AGE_MS = 3_000;
