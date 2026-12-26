import { CheckIcon } from "./ui";

const FACTS = [
  "Familienunternehmen, seit über 25 Jahren in der Hausverwaltung",
  "Mitglied im Verband der nordrhein-westfälischen Immobilienverwalter e. V.",
  "Regelmäßige Fortbildung, damit wir auf dem aktuellen Stand bleiben",
];

export function Trust() {
  return (
    <section className="container-page">
      <div className="reveal grid overflow-hidden rounded-3xl bg-ink text-white lg:grid-cols-2">
        <img
          src="/inhaber.jpg"
          alt="Roswitha und Robert Rickard, Gründer und Inhaber"
          width={560}
          height={374}
          loading="lazy"
          className="h-72 w-full object-cover object-top sm:h-96 lg:h-full"
        />
        <div className="p-7 sm:p-10 lg:p-14">
          <h2 className="font-semibold text-brand-light">Persönlich für Sie da</h2>
          <blockquote className="mt-4 text-2xl leading-snug font-medium sm:text-3xl">
            „Unsere langjährigen Kunden kennen uns auch in Gummistiefeln mit Eimer und Pumpe.“
          </blockquote>
          <p className="mt-4 text-white/70">Roswitha und Robert Rickard, Gründer und Inhaber</p>
          <ul className="mt-8 grid gap-3 border-t border-white/15 pt-6">
            {FACTS.map((fact) => (
              <li key={fact} className="flex gap-3">
                <CheckIcon className="mt-1 size-4 text-brand-light" />
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
