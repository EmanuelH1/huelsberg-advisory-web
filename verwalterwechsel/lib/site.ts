/** Zentrale Unternehmensdaten. Änderungen hier wirken auf der ganzen Seite. */
export const SITE = {
  company: "Robert Rickard Hausverwaltung",
  shortName: "Rickard Hausverwaltung",
  street: "Rosenweg 17",
  city: "48301 Nottuln",
  phoneLabel: "02509 998160",
  phoneHref: "tel:+492509998160",
  phoneHours: "Mo–Fr 9–12 Uhr",
  email: "hausverwaltung@rickard.de",
  website: "https://www.hausverwaltung-rickard.de",
  imprintUrl: "https://www.hausverwaltung-rickard.de/impressum",
  privacyUrl: "https://www.hausverwaltung-rickard.de/datenschutzerklaerung",
} as const;

/** Löschfrist für Anfragen. Muss zu purge_expired_leads() in der Datenbank passen. */
export const RETENTION_MONTHS = 6;
