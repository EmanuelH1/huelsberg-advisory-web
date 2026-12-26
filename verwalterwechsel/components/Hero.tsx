import { ServiceQuickStart } from "./lead-form/ServiceQuickStart";
import { CheckIcon, CtaLink } from "./ui";

const PROMISES = [
  "Familienunternehmen mit über 25 Jahren Erfahrung",
  "Vor Ort in Münster, Nottuln, Lüdinghausen und Dülmen",
  "24h-Notfallnummer nach Geschäftsschluss",
];

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      {/* Das Dreieck aus dem Logo als Bildmotiv */}
      <div
        aria-hidden="true"
        className="absolute top-0 -right-40 h-full w-2/3 bg-[#1a3326] [clip-path:polygon(0_0,100%_50%,0_100%)] max-lg:opacity-60"
      />
      <div className="container-page relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16 lg:py-24">
        <div>
          <p className="font-semibold text-brand-light">Verwalterwechsel in Münster und im Kreis Coesfeld</p>
          <h1 className="mt-4 text-4xl leading-[1.08] font-bold tracking-tight sm:text-5xl">
            <span className="block">Hausverwaltung wechseln?</span> <span className="block">Einfacher als gedacht.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-white/80">
            Beantworten Sie fünf kurze Fragen und erhalten Sie ein unverbindliches Angebot. Persönlich, vor Ort und mit
            wenig Aufwand für Sie.
          </p>
          <CtaLink className="mt-8 w-full sm:w-auto">Jetzt Angebot anfragen</CtaLink>
          <ul className="mt-8 grid gap-3">
            {PROMISES.map((promise) => (
              <li key={promise} className="flex items-center gap-3">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-brand">
                  <CheckIcon className="size-3.5" />
                </span>
                {promise}
              </li>
            ))}
          </ul>
        </div>
        <ServiceQuickStart />
      </div>
    </section>
  );
}
