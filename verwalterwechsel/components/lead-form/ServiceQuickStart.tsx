"use client";

import { SERVICES } from "@/lib/lead-options";
import { FORM_CARD_ID } from "../ui";
import { ChoiceGroup, SERVICE_ICONS } from "./ChoiceGroup";
import { useLeadForm } from "./LeadFormContext";

/** Frage 1 direkt im Hero: Ein Klick startet den Fragebogen bei Frage 2. */
export function ServiceQuickStart() {
  const { draft, choose } = useLeadForm();
  return (
    <div className="rounded-3xl bg-white p-6 text-ink shadow-2xl shadow-black/30 sm:p-8">
      <h2 id="quickstart-title" className="text-2xl leading-tight font-bold">Was möchten Sie verwalten lassen?</h2>
      <p className="mt-1 mb-5 text-mute">Wählen Sie aus und starten Sie direkt.</p>
      <ChoiceGroup
        labelledBy="quickstart-title"
        options={SERVICES}
        icons={SERVICE_ICONS}
        value={draft.service}
        onChoose={(id) => {
          choose("service", id);
          document.getElementById(FORM_CARD_ID)?.scrollIntoView();
        }}
      />
    </div>
  );
}
