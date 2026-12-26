# Landingpage „Verwalterwechsel“

Leadgenerierung für die Rickard Hausverwaltung mit Next.js, React und Tailwind CSS.
Eigenständige App: Die Hülsberg-Website im Hauptverzeichnis des Repositorys bleibt davon unberührt.

## Lokal starten

Voraussetzung: Node.js 22 oder neuer.

```bash
cd verwalterwechsel
npm install
npm run dev      # http://localhost:3000
npm test         # API- und Datenbanktests
```

Ohne Datenbank speichert der Entwicklungsserver Leads in `.data/leads.json`. In Produktion gibt es diesen
Ersatz nicht: Fehlt die Datenbank, sieht der Besucher eine Fehlermeldung mit Telefon und E-Mail als Ausweg.

## 1. Datenbank verbinden (Supabase)

1. Auf supabase.com ein Projekt anlegen, Region **Frankfurt (eu-central-1)**.
2. Im **SQL Editor** nacheinander ausführen: `supabase/migrations/0001_leads.sql`, dann `0002_retention_cron.sql`.
3. Unter **Project Settings → API Keys** den **Secret key** (`sb_secret_…`) kopieren, dazu die Project URL.
4. Zum lokalen Test `.env.example` nach `.env.local` kopieren, `SUPABASE_URL`, `SUPABASE_SECRET_KEY` und
   `LEAD_SECRET` (`openssl rand -hex 32`) eintragen und `npm run dev` neu starten.

Kostenlose Supabase-Projekte werden bei Inaktivität pausiert, dann schlägt das Formular fehl. Für den echten
Betrieb einen bezahlten Tarif wählen.

## 2. Veröffentlichen (Vercel)

GitHub Pages reicht nicht, weil die API einen Server braucht.

1. Auf vercel.com **Add New → Project** wählen und dieses Repository importieren.
2. **Root Directory** auf `verwalterwechsel` setzen. Next.js wird erkannt.
3. Unter **Environment Variables** die Werte aus `.env.example` eintragen und deployen.
   Nach jeder späteren Änderung an den Variablen neu deployen.
4. Unter **Settings → Domains** die Domain hinzufügen, z. B. `anfrage.hausverwaltung-rickard.de`, und den
   angezeigten DNS-Eintrag beim Domainanbieter setzen.

Der Hobby-Tarif von Vercel ist nur für nicht kommerzielle Seiten erlaubt; hier wird Pro benötigt.

## 3. Leads empfangen

- **Übersicht:** Supabase → Table Editor → `leads`. Die Spalte `status` dient der Bearbeitung
  (`neu`, `kontaktiert`, `qualifiziert`, `gewonnen`, `verloren`).
- **E-Mail bei jedem Lead:** Bei resend.com eine Absenderdomain bestätigen und `RESEND_API_KEY`,
  `LEAD_NOTIFY_FROM` und `LEAD_NOTIFY_TO` setzen. Antworten gehen direkt an den Interessenten.
- **Fehlgeschlagene Mails:** Der Lead ist trotzdem gespeichert. `notified_at` bleibt dann leer.

Leads werden nach 6 Monaten automatisch gelöscht, außer der Status ist `gewonnen`.

## Vor dem Start prüfen

- [ ] Testanfrage auf der echten Domain: Eintrag in Supabase und E-Mail angekommen, danach Testeintrag löschen
- [ ] Budgetstufen in `lib/lead-options.ts` mit der Rickard Hausverwaltung abstimmen
- [ ] `/datenschutz` rechtlich prüfen lassen und an die tatsächlich genutzten Dienstleister anpassen
- [ ] Verträge zur Auftragsverarbeitung mit Vercel, Supabase und Resend abschließen

## Schutzmaßnahmen

| Maßnahme | Ort |
| --- | --- |
| Verbindliche Prüfung aller Felder auf dem Server | `lib/lead-schema.ts` |
| Signiertes Formular-Token, Honeypot, Herkunftsprüfung | `app/api/leads/route.ts` |
| Höchstens 5 Leads je Stunde und Anschluss, keine Doppeleinsendung binnen 24 h | `submit_lead()` in der Migration |
| Kein öffentlicher Datenbankzugriff (RLS ohne Policies) | `0001_leads.sql` |
| Geheime Schlüssel nur in Serverdateien (`server-only`) | `lib/server/` |

Texte und Kontaktdaten: `lib/site.ts` und `components/`. Wird der Einwilligungstext geändert, auch
`CONSENT_VERSION` in `lib/lead-schema.ts` erhöhen.
