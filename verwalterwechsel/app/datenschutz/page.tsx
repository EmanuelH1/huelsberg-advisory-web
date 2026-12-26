import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RETENTION_MONTHS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Datenschutzhinweise zur Anfrage | Rickard Hausverwaltung",
  robots: { index: false },
};

const link = "font-medium text-brand-dark underline underline-offset-4";

export default function PrivacyPage() {
  return (
    <>
      <Header />
      <main className="mx-auto grid max-w-3xl gap-8 px-5 py-12 sm:py-20">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">Datenschutzhinweise zur Anfrage</h1>
          <p className="mt-4 text-mute">
            Diese Hinweise gelten für diese Seite und ihren Fragebogen. Sie ergänzen unsere allgemeine{" "}
            <a href={SITE.privacyUrl} className={link}>Datenschutzerklärung</a>.
          </p>
        </div>

        <Block title="Verantwortlicher">
          <p>
            {SITE.company}, {SITE.street}, {SITE.city}
            <br />
            Telefon {SITE.phoneLabel}, E-Mail <a href={`mailto:${SITE.email}`} className={link}>{SITE.email}</a>
          </p>
        </Block>

        <Block title="Welche Daten wir verarbeiten">
          <p>
            Ihre Angaben im Fragebogen: gewünschte Leistung, Startzeitpunkt, Budget, Postleitzahl der Immobilie, Anzahl der
            Einheiten (freiwillig), Name, E-Mail-Adresse und Telefonnummer. Dazu speichern wir Zeitpunkt und Wortlaut Ihrer
            Einwilligung und, falls vorhanden, Kampagnenangaben aus dem aufgerufenen Link (utm-Parameter).
          </p>
          <p>
            Zum Schutz vor Spam und doppelten Einsendungen speichern wir außerdem einen nicht lesbaren Prüfwert Ihrer
            IP-Adresse für etwa 24 bis 48 Stunden und einen Prüfwert Ihrer Anfrage.
          </p>
        </Block>

        <Block title="Zweck und Rechtsgrundlage">
          <p>
            Wir bearbeiten damit Ihre Anfrage und nehmen dazu Kontakt mit Ihnen auf. Grundlage sind Ihre Einwilligung (Art. 6
            Abs. 1 lit. a DSGVO) und die Anbahnung eines Vertrags (Art. 6 Abs. 1 lit. b DSGVO). Der Schutz vor Missbrauch
            beruht auf unserem berechtigten Interesse an einem sicheren Formular (Art. 6 Abs. 1 lit. f DSGVO).
          </p>
        </Block>

        <Block title="Empfänger">
          <p>
            Technische Dienstleister verarbeiten die Daten in unserem Auftrag (Art. 28 DSGVO): Vercel Inc. (Hosting), Supabase
            Inc. (Datenbank) und Resend (Benachrichtigung per E-Mail). Diese Anbieter haben ihren Sitz in den USA. Eine Übermittlung
            dorthin stützt sich auf einen Angemessenheitsbeschluss oder auf Standardvertragsklauseln der EU-Kommission (Art. 45, 46
            DSGVO).
          </p>
        </Block>

        <Block title="Speicherdauer">
          <p>
            Kommt kein Vertrag zustande, löschen wir Ihre Anfrage nach {RETENTION_MONTHS} Monaten. Bei einem Vertrag gelten die
            gesetzlichen Aufbewahrungsfristen.
          </p>
        </Block>

        <Block title="Cookies und Tracking">
          <p>Diese Seite setzt keine Cookies, nutzt keine Analyse-Werkzeuge und lädt Schriften vom eigenen Server.</p>
        </Block>

        <Block title="Ihre Rechte">
          <p>
            Sie können Ihre Einwilligung jederzeit mit Wirkung für die Zukunft widerrufen, zum Beispiel per E-Mail an {SITE.email}.
            Sie haben das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung der Verarbeitung, Datenübertragbarkeit und
            Widerspruch. Außerdem können Sie sich bei einer Aufsichtsbehörde beschweren, in Nordrhein-Westfalen bei der
            Landesbeauftragten für Datenschutz und Informationsfreiheit (LDI NRW). Sie müssen keine Daten angeben; ohne
            die Pflichtangaben können wir Ihre Anfrage über dieses Formular aber nicht bearbeiten.
          </p>
        </Block>

        <a href="/" className={link}>Zurück zur Anfrage</a>
      </main>
      <Footer />
    </>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <h2 className="text-xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}
