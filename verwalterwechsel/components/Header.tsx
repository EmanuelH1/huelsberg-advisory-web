import { SITE } from "@/lib/site";
import { FORM_ANCHOR, PhoneIcon } from "./ui";

export function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-line/60 bg-white/95 backdrop-blur">
      <div className="container-page flex items-center justify-between gap-3 py-3">
        <a href={SITE.website} aria-label={`${SITE.shortName}, zur Website`} className="flex items-center gap-2.5">
          <img src="/logo.png" alt="" width={34} height={40} className="h-9 w-auto sm:h-10" />
          <span>
            <span className="block text-xl leading-none font-bold sm:text-2xl">RICKARD</span>
            <span className="mt-1 block text-[0.5rem] leading-none font-semibold tracking-[0.3em] text-brand-dark sm:text-[0.56rem]">
              HAUSVERWALTUNG
            </span>
          </span>
        </a>
        <div className="flex items-center gap-2">
          <a
            href={SITE.phoneHref}
            aria-label={`Anrufen: ${SITE.phoneLabel}`}
            className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-2 font-semibold transition hover:text-brand-dark"
          >
            <PhoneIcon className="size-5" />
            <span className="hidden sm:inline">{SITE.phoneLabel}</span>
          </a>
          <a
            href={`#${FORM_ANCHOR}`}
            className="inline-flex min-h-11 items-center rounded-xl bg-brand-dark px-4 text-sm font-semibold whitespace-nowrap text-white transition hover:bg-brand-deep sm:text-base"
          >
            <span className="sm:hidden">Anfragen</span>
            <span className="hidden sm:inline">Angebot anfragen</span>
          </a>
        </div>
      </div>
    </header>
  );
}
