import { Benefits } from "./Benefits";
import { Faq } from "./Faq";
import { FinalCta } from "./FinalCta";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Hero } from "./Hero";
import { LeadFormProvider } from "./lead-form/LeadFormContext";
import { LeadSection } from "./lead-form/LeadSection";
import { Process } from "./Process";
import { Trust } from "./Trust";

export function LandingPage() {
  return (
    <LeadFormProvider>
      <Header />
      <main>
        <Hero />
        <Benefits />
        <LeadSection />
        <Process />
        <Trust />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
    </LeadFormProvider>
  );
}
