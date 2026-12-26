import "server-only";

const DEV_SECRET = "nur-fuer-die-lokale-entwicklung";

/** In Produktion ist das Geheimnis Pflicht; ohne Wert nimmt die API keine Anfragen an. */
export function getLeadSecret(): string | null {
  const secret = process.env.LEAD_SECRET;
  if (secret) return secret;
  return process.env.NODE_ENV === "production" ? null : DEV_SECRET;
}
