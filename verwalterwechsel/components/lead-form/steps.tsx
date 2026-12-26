"use client";

import type { ReactNode } from "react";
import { BUDGETS, SERVICES, START_TIMES, UNIT_COUNTS, type Option } from "@/lib/lead-options";
import { CONSENT_TEXT } from "@/lib/lead-schema";
import { ChoiceGroup, SERVICE_ICONS } from "./ChoiceGroup";
import { useLeadForm } from "./LeadFormContext";
import { FieldError, TextField } from "./TextField";

export const STEP_TITLE_ID = "lead-step-title";

type Step = { title: string; hint: string; content: ReactNode };

export const STEPS: readonly Step[] = [
  {
    title: "Welche Leistung benötigen Sie?",
    hint: "Wählen Sie die passende Verwaltung.",
    content: <ChoiceStep field="service" options={SERVICES} icons={SERVICE_ICONS} />,
  },
  {
    title: "Wann soll die Verwaltung starten?",
    hint: "Eine grobe Einschätzung reicht.",
    content: <ChoiceStep field="startTime" options={START_TIMES} />,
  },
  {
    title: "Welches Budget planen Sie ein?",
    hint: "Je Einheit und Monat, unverbindlich.",
    content: <ChoiceStep field="budget" options={BUDGETS} />,
  },
  {
    title: "Wo liegt die Immobilie?",
    hint: "Die Postleitzahl genügt.",
    content: <LocationStep />,
  },
  {
    title: "Wie erreichen wir Sie?",
    hint: "Wir melden uns persönlich bei Ihnen. Alle Felder sind Pflichtfelder.",
    content: <ContactStep />,
  },
];

function ChoiceStep({ field, options, icons }: {
  field: "service" | "startTime" | "budget";
  options: readonly Option[];
  icons?: typeof SERVICE_ICONS;
}) {
  const { draft, errors, choose } = useLeadForm();
  const errorId = `${field}-error`;
  return (
    <>
      <ChoiceGroup
        labelledBy={STEP_TITLE_ID}
        describedBy={errors[field] ? errorId : undefined}
        options={options}
        icons={icons}
        value={draft[field]}
        onChoose={(id) => choose(field, id)}
      />
      <FieldError id={errorId} message={errors[field]} />
    </>
  );
}

function LocationStep() {
  const { draft, errors, setValue } = useLeadForm();
  const postalCode = draft.postalCode ?? "";
  const isOutsideRegion = postalCode.length === 5 && !/^(48|59)/.test(postalCode);
  return (
    <div className="grid gap-6">
      <div>
        <TextField
          name="postalCode"
          label="Postleitzahl der Immobilie"
          inputMode="numeric"
          maxLength={5}
          placeholder="z. B. 48301"
          value={postalCode}
          error={errors.postalCode}
          onValueChange={(value) => setValue("postalCode", value.replace(/\D/g, ""))}
        />
        {isOutsideRegion && (
          <p className="mt-2 text-sm text-mute" role="status">
            Unser Schwerpunkt ist Münster und der Kreis Coesfeld. Fragen Sie trotzdem gern an.
          </p>
        )}
      </div>
      <fieldset>
        <legend className="font-semibold">
          Anzahl der Einheiten <span className="font-normal text-mute">(freiwillig)</span>
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {UNIT_COUNTS.map(({ id, label }) => {
            const isSelected = draft.unitCount === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setValue("unitCount", isSelected ? undefined : id)}
                className={`min-h-11 rounded-xl border-[1.5px] px-4 font-medium transition ${
                  isSelected ? "border-brand-dark bg-brand-tint" : "border-line bg-white hover:border-brand-dark"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );
}

function ContactStep() {
  const { draft, errors, setValue } = useLeadForm();
  return (
    <div className="grid gap-4">
      <TextField
        name="name"
        label="Vor- und Nachname"
        autoComplete="name"
        value={draft.name ?? ""}
        error={errors.name}
        onValueChange={(value) => setValue("name", value)}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          name="email"
          label="E-Mail"
          type="email"
          autoComplete="email"
          value={draft.email ?? ""}
          error={errors.email}
          onValueChange={(value) => setValue("email", value)}
        />
        <TextField
          name="phone"
          label="Telefon"
          type="tel"
          autoComplete="tel"
          value={draft.phone ?? ""}
          error={errors.phone}
          onValueChange={(value) => setValue("phone", value)}
        />
      </div>
      <div>
        <div className="flex items-start gap-3">
          <input
            id="consent"
            name="consent"
            type="checkbox"
            checked={draft.consent ?? false}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            onChange={(event) => setValue("consent", event.target.checked)}
            className="mt-0.5 size-6 shrink-0 accent-brand-dark"
          />
          <label htmlFor="consent" className="text-sm text-mute">{CONSENT_TEXT}</label>
        </div>
        <FieldError id="consent-error" message={errors.consent} />
        <p className="mt-3 text-sm text-mute">
          Mehr dazu in den{" "}
          <a href="/datenschutz" target="_blank" className="font-medium text-brand-dark underline underline-offset-4">
            Datenschutzhinweisen
          </a>
          .
        </p>
      </div>
    </div>
  );
}
