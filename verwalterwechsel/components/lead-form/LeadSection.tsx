import { FORM_ANCHOR, LockIcon, SectionHeading } from "../ui";
import { LeadForm } from "./LeadForm";

export function LeadSection() {
  return (
    <section id={FORM_ANCHOR} className="bg-white">
      <div className="container-page grid gap-8 py-14 sm:py-20 lg:grid-cols-[1fr_1.35fr] lg:gap-16">
        <div>
          <SectionHeading eyebrow="Ihre Anfrage" title="Fünf Fragen bis zu Ihrem Angebot.">
            Unverbindlich und in wenigen Minuten erledigt. Wir melden uns persönlich bei Ihnen.
          </SectionHeading>
          <p className="mt-6 flex gap-3 text-mute max-lg:hidden">
            <LockIcon className="size-6 text-brand-dark" />
            Ihre Angaben werden verschlüsselt übertragen und nur für Ihre Anfrage verwendet.
          </p>
        </div>
        <LeadForm />
      </div>
    </section>
  );
}
