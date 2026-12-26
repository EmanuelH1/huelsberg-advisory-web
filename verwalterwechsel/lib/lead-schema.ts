import { z } from "zod";
import { BUDGETS, SERVICES, START_TIMES, UNIT_COUNTS, type Option } from "./lead-options";

/** Dieselben Regeln gelten im Browser und auf dem Server. Verbindlich ist immer der Server. */

/** Bei jeder Textänderung der Einwilligung hochzählen: Die Version wird je Lead gespeichert. */
export const CONSENT_VERSION = "2026-12-v1";
export const CONSENT_TEXT =
  "Ich willige ein, dass die Robert Rickard Hausverwaltung meine Angaben zur Bearbeitung meiner Anfrage speichert und mich dazu per E-Mail und Telefon kontaktiert. Die Einwilligung kann ich jederzeit mit Wirkung für die Zukunft widerrufen, z. B. per E-Mail an hausverwaltung@rickard.de.";

const ids = <T extends Option>(options: readonly T[]) =>
  options.map((option) => option.id) as [T["id"], ...T["id"][]];

const CONTROL_CHARS = /[\u0000-\u001F\u007F]/;
const PHONE = /^\+?[\d\s()/.-]+$/;

export const leadSchema = z.object({
  service: z.enum(ids(SERVICES), { error: "Bitte wählen Sie eine Leistung aus." }),
  startTime: z.enum(ids(START_TIMES), { error: "Bitte wählen Sie einen Zeitraum aus." }),
  budget: z.enum(ids(BUDGETS), { error: "Bitte wählen Sie ein Budget aus." }),
  postalCode: z
    .string({ error: "Bitte geben Sie die Postleitzahl an." })
    .trim()
    .regex(/^(?!00)\d{5}$/, "Bitte geben Sie eine gültige Postleitzahl mit 5 Ziffern an."),
  unitCount: z.enum(ids(UNIT_COUNTS)).optional(),
  name: z
    .string({ error: "Bitte geben Sie Ihren Namen an." })
    .trim()
    .min(2, "Bitte geben Sie Ihren Namen an.")
    .max(120, "Bitte kürzen Sie den Namen auf 120 Zeichen.")
    .refine((value) => !CONTROL_CHARS.test(value), "Der Name enthält ungültige Zeichen."),
  email: z
    .string({ error: "Bitte geben Sie Ihre E-Mail-Adresse an." })
    .trim()
    .toLowerCase()
    .min(1, "Bitte geben Sie Ihre E-Mail-Adresse an.")
    .max(160, "Diese E-Mail-Adresse ist zu lang.")
    .pipe(z.email("Bitte prüfen Sie die E-Mail-Adresse.")),
  phone: z
    .string({ error: "Bitte geben Sie Ihre Telefonnummer an." })
    .trim()
    .min(1, "Bitte geben Sie Ihre Telefonnummer an.")
    .max(30, "Bitte prüfen Sie die Telefonnummer.")
    .refine((value) => {
      const digits = value.replace(/\D/g, "").length;
      return PHONE.test(value) && digits >= 6 && digits <= 16;
    }, "Bitte prüfen Sie die Telefonnummer."),
  consent: z.literal(true, { error: "Bitte stimmen Sie der Verarbeitung Ihrer Angaben zu." }),
});

const utm = z.string().max(120).optional();

export const submissionSchema = leadSchema.extend({
  /** Vom Browser erzeugt: Eine wiederholte Übertragung derselben Anfrage wird nur einmal gespeichert. */
  submissionId: z.uuid(),
  token: z.string().max(200),
  /** Unsichtbares Feld, das nur Bots ausfüllen. */
  website: z.string().max(500),
  source: z.object({ utm_source: utm, utm_medium: utm, utm_campaign: utm, utm_content: utm, utm_term: utm }),
});

export type Lead = z.output<typeof leadSchema>;
export type LeadSubmission = z.output<typeof submissionSchema>;
export type LeadField = keyof Lead;
export type FieldErrors = Partial<Record<LeadField, string>>;

/** Noch unvollständige Eingaben, während der Fragebogen ausgefüllt wird. */
export type LeadDraft = { [K in Exclude<LeadField, "consent">]?: string } & { consent?: boolean };

/** Prüft nur die genannten Felder und liefert je Feld die erste Meldung. */
export function validateFields(draft: LeadDraft, fields: readonly LeadField[]): FieldErrors {
  const result = leadSchema.safeParse(draft);
  return result.success ? {} : pickErrors(result.error.issues, fields);
}

export function pickErrors(
  issues: readonly { path: PropertyKey[]; message: string }[],
  fields: readonly LeadField[],
): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of issues) {
    const field = issue.path[0] as LeadField;
    if (fields.includes(field)) errors[field] ??= issue.message;
  }
  return errors;
}
