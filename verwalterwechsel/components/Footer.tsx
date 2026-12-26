import { SITE } from "@/lib/site";

const LINKS = [
  { href: SITE.imprintUrl, label: "Impressum" },
  { href: "/datenschutz", label: "Datenschutz" },
];

export function Footer() {
  return (
    <footer className="bg-ink text-white/70">
      <div className="container-page flex flex-col justify-between gap-6 py-10 sm:flex-row">
        <address className="leading-relaxed not-italic">
          <span className="font-semibold text-white">{SITE.company}</span>
          <br />
          {SITE.street}, {SITE.city}
          <br />
          <a href={`mailto:${SITE.email}`} className="underline-offset-4 hover:text-white hover:underline">{SITE.email}</a>
        </address>
        <nav aria-label="Rechtliches" className="flex gap-6">
          {LINKS.map(({ href, label }) => (
            <a key={href} href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:text-white hover:underline">
              {label}
            </a>
          ))}
        </nav>
      </div>
    </footer>
  );
}
