import { SectionHeading } from "./ui";

const STEPS = [
  { title: "Anfrage senden", text: "Sie beantworten die fünf Fragen. Damit kennen wir die wichtigsten Eckdaten." },
  { title: "Persönlich besprechen", text: "Wir melden uns, sehen uns die Immobilie an und erstellen Ihr Angebot." },
  { title: "Wir übernehmen", text: "Der Wechsel geht schnell und macht Ihnen wenig Aufwand." },
];

export function Process() {
  return (
    <section className="container-page py-16 sm:py-24">
      <SectionHeading eyebrow="So geht der Wechsel" title="In drei Schritten zur neuen Verwaltung." />
      <ol className="mt-10 grid gap-8 md:grid-cols-3">
        {STEPS.map(({ title, text }, index) => (
          <li key={title} className="reveal flex gap-5 md:flex-col md:gap-4">
            <span
              aria-hidden="true"
              className="grid size-14 shrink-0 place-items-center rounded-full bg-ink text-2xl font-bold text-white"
            >
              {index + 1}
            </span>
            <div>
              <h3 className="text-xl font-semibold">{title}</h3>
              <p className="mt-2 text-mute">{text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
