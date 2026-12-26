import { SITE } from "@/lib/site";
import { SectionHeading } from "./ui";

const QUESTIONS = [
  {
    question: "Kann eine Eigentümergemeinschaft den Verwalter jederzeit wechseln?",
    answer:
      "Ja. Die Eigentümerversammlung kann den Verwalter jederzeit per Mehrheitsbeschluss abberufen. Der Verwaltervertrag endet dann spätestens sechs Monate später (§ 26 Abs. 3 WEG). Für den Wechsel braucht es außerdem einen Beschluss, der die neue Verwaltung bestellt.",
  },
  {
    question: "Was gilt beim Wechsel der Mietverwaltung?",
    answer:
      "Hier entscheiden Sie als Eigentümer allein. Wann Sie wechseln können, richtet sich nach der Laufzeit und Kündigungsfrist in Ihrem bestehenden Verwaltervertrag.",
  },
  {
    question: "Was kostet die Verwaltung?",
    answer:
      "Das hängt von Ihrer Immobilie und den gewünschten Leistungen ab. Bei Eigentümergemeinschaften richtet sich die Gebühr nach dem tatsächlichen Aufwand, bei der Mietverwaltung nach den Paketen, die Sie wählen. Den Preis nennen wir Ihnen im persönlichen Angebot.",
  },
  {
    question: "Warum fragen Sie nach meinem Budget?",
    answer:
      "Damit wir Ihnen passende Leistungen vorschlagen können. Die Angabe ist unverbindlich. Wenn Sie noch keine Vorstellung haben, wählen Sie einfach „Noch offen“.",
  },
  {
    question: "Verpflichtet mich die Anfrage zu etwas?",
    answer: "Nein. Die Anfrage ist unverbindlich. Ein Vertrag kommt erst zustande, wenn Sie unser Angebot annehmen.",
  },
  {
    question: "Was passiert mit meinen Daten?",
    answer: `Wir verwenden Ihre Angaben nur, um Ihre Anfrage zu bearbeiten. Ihre Einwilligung können Sie jederzeit per E-Mail an ${SITE.email} widerrufen. Alle Einzelheiten stehen in den Datenschutzhinweisen.`,
  },
];

export function Faq() {
  return (
    <section className="container-page grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.6fr]">
      <SectionHeading eyebrow="Häufige Fragen" title="Gut zu wissen vor dem Wechsel." />
      <div className="divide-y divide-line border-y border-line">
        {QUESTIONS.map(({ question, answer }) => (
          <details key={question} name="faq" className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold transition hover:text-brand-dark [&::-webkit-details-marker]:hidden">
              {question}
              <span
                aria-hidden="true"
                className="text-2xl leading-none font-normal text-brand-dark transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="max-w-prose pb-6 text-mute">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
