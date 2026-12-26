import { MIN_FORM_AGE_MS, type LeadErrorCode, type LeadResponse } from "./api-types";
import type { LeadDraft } from "./lead-schema";

const TIMEOUT_MS = 20_000;
const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

type FormToken = { value: string; receivedAt: number };
let tokenRequest: Promise<FormToken> | null = null;

/** Holt das Formular-Token im Hintergrund, sobald jemand mit dem Fragebogen beginnt. */
export function prepareToken(): Promise<FormToken> {
  tokenRequest ??= fetch("/api/leads/token", { cache: "no-store", signal: AbortSignal.timeout(TIMEOUT_MS) })
    .then(async (response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const { token } = (await response.json()) as { token: string };
      return { value: token, receivedAt: Date.now() };
    })
    .catch((error) => {
      tokenRequest = null;
      throw error;
    });
  return tokenRequest;
}

export async function submitLead(draft: LeadDraft, submissionId: string, website: string): Promise<LeadResponse> {
  try {
    const token = await prepareToken();
    // Der Server lehnt zu frische Token ab. Nach einem Neuladen des Tokens kurz warten.
    const wait = MIN_FORM_AGE_MS + 200 - (Date.now() - token.receivedAt);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));

    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...draft, submissionId, website, token: token.value, source: readUtm() }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const result = (await response.json()) as LeadResponse;
    if (!result.ok && result.code === "token") tokenRequest = null;
    return result;
  } catch {
    return failure("network", "Die Verbindung zum Server ist fehlgeschlagen.");
  }
}

function failure(code: LeadErrorCode, message: string): LeadResponse {
  return { ok: false, code, message };
}

function readUtm(): Record<string, string> {
  const params = new URLSearchParams(window.location.search);
  return Object.fromEntries(
    UTM_KEYS.flatMap((key) => {
      const value = params.get(key);
      return value ? [[key, value.slice(0, 120)]] : [];
    }),
  );
}
