import { SITE } from "@/lib/site";
import { CtaLink } from "./ui";

export function FinalCta() {
  return (
    <section className="bg-brand-tint">
      <div className="container-page flex flex-col items-start gap-8 py-14 sm:py-20 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h2 className="text-3xl leading-tight font-bold sm:text-4xl">Bereit für eine Verwaltung, die sich kümmert?</h2>
          <p className="mt-3 text-lg text-mute">Fünf Fragen genügen. Danach melden wir uns persönlich bei Ihnen.</p>
        </div>
        <div className="w-full lg:w-auto lg:text-center">
          <CtaLink className="w-full sm:w-auto">Jetzt Angebot anfragen</CtaLink>
          <p className="mt-4 text-mute">
            Lieber telefonieren? {SITE.phoneHours}:{" "}
            <a href={SITE.phoneHref} className="font-semibold whitespace-nowrap text-brand-dark underline underline-offset-4">
              {SITE.phoneLabel}
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}
