import "server-only";
import { BUDGETS, SERVICES, START_TIMES, UNIT_COUNTS, labelOf } from "@/lib/lead-options";
import type { NewLead } from "./lead-store";

/** Schickt den Lead per E-Mail. Liefert false, wenn der Versand nicht eingerichtet ist. */
export async function notifyNewLead(lead: NewLead): Promise<boolean> {
  const { RESEND_API_KEY, LEAD_NOTIFY_FROM, LEAD_NOTIFY_TO } = process.env;
  if (!RESEND_API_KEY || !LEAD_NOTIFY_FROM || !LEAD_NOTIFY_TO) return false;

  const service = labelOf(SERVICES, lead.service);
  const source = Object.entries(lead.source).map(([key, value]) => `${key}=${value}`);

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": lead.submissionId,
    },
    body: JSON.stringify({
      from: LEAD_NOTIFY_FROM,
      to: LEAD_NOTIFY_TO.split(",").map((address) => address.trim()),
      reply_to: lead.email,
      subject: `Neue Anfrage: ${service} · PLZ ${lead.postalCode}`,
      text: [
        `Leistung: ${service}`,
        `Start: ${labelOf(START_TIMES, lead.startTime)}`,
        `Budget je Einheit/Monat: ${labelOf(BUDGETS, lead.budget)}`,
        `PLZ der Immobilie: ${lead.postalCode}`,
        `Einheiten: ${labelOf(UNIT_COUNTS, lead.unitCount)}`,
        "",
        `Name: ${lead.name}`,
        `E-Mail: ${lead.email}`,
        `Telefon: ${lead.phone}`,
        "",
        `Quelle: ${source.join(", ") || "direkt"}`,
      ].join("\n"),
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend antwortet mit HTTP ${response.status}`);
  return true;
}
