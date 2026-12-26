export type Option<Id extends string = string> = {
  readonly id: Id;
  readonly label: string;
  readonly hint?: string;
};

/*
 * Antwortmöglichkeiten des Fragebogens. Die Beschriftungen lassen sich frei ändern,
 * die ids landen in der Datenbank und sollten stabil bleiben.
 */
export const SERVICES = [
  { id: "weg", label: "WEG-Verwaltung", hint: "Für eine Eigentümergemeinschaft" },
  { id: "miet", label: "Mietverwaltung", hint: "Für Eigentümer und Vermieter" },
  { id: "gewerbe_se", label: "Gewerbe oder Sondereigentum", hint: "Individuelle Betreuung" },
] as const satisfies readonly Option[];

export const START_TIMES = [
  { id: "asap", label: "So bald wie möglich" },
  { id: "1_3_months", label: "In 1 bis 3 Monaten" },
  { id: "3_6_months", label: "In 3 bis 6 Monaten" },
  { id: "later", label: "In mehr als 6 Monaten" },
  { id: "undecided", label: "Steht noch nicht fest" },
] as const satisfies readonly Option[];

export const BUDGETS = [
  { id: "under_25", label: "Bis 25 €" },
  { id: "25_35", label: "25 bis 35 €" },
  { id: "over_35", label: "Über 35 €" },
  { id: "open", label: "Noch offen", hint: "Bitte beraten Sie mich" },
] as const satisfies readonly Option[];

export const UNIT_COUNTS = [
  { id: "1_5", label: "1 bis 5" },
  { id: "6_10", label: "6 bis 10" },
  { id: "11_20", label: "11 bis 20" },
  { id: "21_50", label: "21 bis 50" },
  { id: "over_50", label: "Über 50" },
] as const satisfies readonly Option[];

export type ServiceId = (typeof SERVICES)[number]["id"];

export function labelOf(options: readonly Option[], id: string | undefined): string {
  return options.find((option) => option.id === id)?.label ?? "–";
}
