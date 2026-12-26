import { after } from "next/server";
import type { LeadErrorCode, LeadResponse } from "@/lib/api-types";
import { leadSchema, pickErrors, submissionSchema, type FieldErrors, type LeadField } from "@/lib/lead-schema";
import { getLeadSecret } from "@/lib/server/config";
import { isValidFormToken } from "@/lib/server/form-token";
import { getLeadStore, type LeadStore, type NewLead, type SaveResult } from "@/lib/server/lead-store";
import { notifyNewLead } from "@/lib/server/notify";
import { hashClientIp, hmac, isSameOrigin } from "@/lib/server/request";

const MAX_BODY_CHARS = 10_000;
const LEAD_FIELDS = Object.keys(leadSchema.shape) as LeadField[];

const UNAVAILABLE = "Ihre Anfrage konnte gerade nicht gespeichert werden.";

function fail(status: number, code: LeadErrorCode, message: string, fieldErrors?: FieldErrors) {
  return Response.json({ ok: false, code, message, fieldErrors } satisfies LeadResponse, { status });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request) || !request.headers.get("content-type")?.startsWith("application/json")) {
    return fail(403, "invalid", "Diese Anfrage ist nicht erlaubt.");
  }

  const body = await request.text();
  if (body.length > MAX_BODY_CHARS) return fail(413, "invalid", "Die Anfrage ist zu groß.");

  const parsed = submissionSchema.safeParse(parseJson(body));
  if (!parsed.success) {
    return fail(
      422,
      "invalid",
      "Bitte prüfen Sie Ihre Angaben.",
      pickErrors(parsed.error.issues, LEAD_FIELDS),
    );
  }
  const { token, website, consent: _consent, ...input } = parsed.data;

  // Kein stiller Schein-Erfolg: Füllt ein Autofill das Feld versehentlich, erfährt der Besucher davon.
  if (website !== "") return fail(400, "spam", "Unser Spamschutz hat die Anfrage blockiert.");

  const secret = getLeadSecret();
  const store = getLeadStore();
  if (!secret || !store) {
    console.error("Lead-API nicht konfiguriert: SUPABASE_URL, SUPABASE_SECRET_KEY und LEAD_SECRET setzen.");
    return fail(503, "unavailable", UNAVAILABLE);
  }

  if (!isValidFormToken(token, secret)) {
    return fail(400, "token", "Das Formular ist abgelaufen. Bitte senden Sie die Anfrage noch einmal ab.");
  }

  const lead: NewLead = {
    ...input,
    dedupeHash: hmac(
      [input.email, input.phone.replace(/\D/g, ""), input.service, input.postalCode].join("|"),
      secret,
    ),
    ipHash: hashClientIp(request, secret),
  };

  let result: SaveResult;
  try {
    result = await store.save(lead);
  } catch (error) {
    // Bewusst ohne Lead-Daten: Personenbezogene Angaben gehören nicht ins Log.
    console.error("Lead konnte nicht gespeichert werden:", error);
    return fail(503, "unavailable", UNAVAILABLE);
  }

  switch (result) {
    case "duplicate":
      return fail(409, "duplicate", "Diese Anfrage liegt uns bereits vor.");
    case "rate_limited":
      return fail(429, "rate_limited", "Von Ihrem Anschluss kamen zu viele Anfragen in kurzer Zeit.");
    case "created":
      after(() => notify(store, lead));
      break;
    case "replayed":
      break;
  }
  return Response.json({ ok: true } satisfies LeadResponse, { status: 201 });
}

/** Läuft nach der Antwort. Der Lead ist dann schon gespeichert und geht bei Mailfehlern nicht verloren. */
async function notify(store: LeadStore, lead: NewLead) {
  try {
    if (await notifyNewLead(lead)) await store.markNotified(lead.submissionId);
  } catch (error) {
    console.error(`Benachrichtigung für ${lead.submissionId} fehlgeschlagen:`, error);
  }
}

function parseJson(body: string): unknown {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}
