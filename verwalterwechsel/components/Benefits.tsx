import type { ComponentType } from "react";
import { BuildingIcon, KeyIcon, PinIcon, ScaleIcon, SectionHeading, ToolIcon } from "./ui";

const BENEFITS: { icon: ComponentType; title: string; text: string }[] = [
  {
    icon: PinIcon,
    title: "Nah an Ihrer Immobilie",
    text: "Wir betreuen Häuser dort, wo wir selbst zu Hause sind. Kurze Wege statt anonymer Hotline.",
  },
  {
    icon: ScaleIcon,
    title: "Vergütung nach Aufwand",
    text: "Wir sehen uns die Immobilie vom Keller bis zum Dach an und kalkulieren danach Ihren individuellen Preis.",
  },
  {
    icon: ToolIcon,
    title: "Eigener Handwerkerservice",
    text: "Kleine Reparaturen erledigt unser Handwerkerservice. Das geht schnell und ist günstig für Sie.",
  },
];

const PACKAGES = [
  {
    icon: BuildingIcon,
    title: "Für Eigentümergemeinschaften",
    text: "Wir sind neutral, hören jede Stimme und führen Eigentümerversammlungen mit genug Zeit zu einem gemeinsamen Ergebnis.",
  },
  {
    icon: KeyIcon,
    title: "Für Vermieter",
    text: "Grundpaket plus Zusatzpakete: Sie zahlen nur die Leistung, die Sie wirklich benötigen. Auf Wunsch auch nur die jährliche Abrechnung.",
  },
];

export function Benefits() {
  return (
    <section className="container-page py-16 sm:py-24">
      <SectionHeading eyebrow="Ihre Vorteile" title="Eine Verwaltung, die Ihre Immobilie wirklich kennt." />
      <ul className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-3">
        {BENEFITS.map(({ icon: Icon, title, text }) => (
          <li key={title} className="reveal border-t-2 border-brand pt-6">
            <span className="text-brand-dark"><Icon /></span>
            <h3 className="mt-4 text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-mute">{text}</p>
          </li>
        ))}
      </ul>
      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {PACKAGES.map(({ icon: Icon, title, text }) => (
          <li key={title} className="reveal flex flex-col gap-4 rounded-3xl bg-white p-7 sm:flex-row">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand-tint text-brand-dark"><Icon /></span>
            <div>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-mute">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
