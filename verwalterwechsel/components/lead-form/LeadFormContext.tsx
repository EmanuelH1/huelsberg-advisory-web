"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { LeadErrorCode } from "@/lib/api-types";
import { validateFields, type FieldErrors, type LeadDraft, type LeadField } from "@/lib/lead-schema";
import { prepareToken, submitLead } from "@/lib/submit-lead";

/** Pflichtfelder je Schritt. Die Reihenfolge bestimmt den Fragebogen. */
export const STEP_FIELDS: readonly (readonly LeadField[])[] = [
  ["service"],
  ["startTime"],
  ["budget"],
  ["postalCode", "unitCount"],
  ["name", "email", "phone", "consent"],
];
const LAST_STEP = STEP_FIELDS.length - 1;

type Status =
  | { type: "editing" }
  | { type: "submitting" }
  | { type: "success" }
  | { type: "failed"; code: LeadErrorCode; message: string };

type LeadFormState = {
  step: number;
  direction: "forward" | "back";
  draft: LeadDraft;
  errors: FieldErrors;
  status: Status;
  setValue: <K extends keyof LeadDraft>(field: K, value: LeadDraft[K]) => void;
  /** Auswahl übernehmen und direkt zur nächsten Frage gehen. */
  choose: (field: "service" | "startTime" | "budget", value: string) => void;
  next: () => FieldErrors;
  back: () => void;
  submit: (website: string) => Promise<FieldErrors>;
};

const LeadFormContext = createContext<LeadFormState | null>(null);

export function useLeadForm(): LeadFormState {
  const context = useContext(LeadFormContext);
  if (!context) throw new Error("useLeadForm braucht einen LeadFormProvider.");
  return context;
}

export function LeadFormProvider({ children }: { children: ReactNode }) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [draft, setDraft] = useState<LeadDraft>({});
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<Status>({ type: "editing" });
  const attempt = useRef<{ id: string; content: string } | null>(null);
  const isSending = useRef(false);

  useEffect(() => {
    // Ein Fehler hier ist unkritisch: Beim Absenden wird das Token erneut angefordert.
    if (step > 0) prepareToken().catch(() => {});
  }, [step]);

  const goTo = useCallback((target: number, towards: "forward" | "back") => {
    setDirection(towards);
    setErrors({});
    setStatus({ type: "editing" });
    setStep(target);
  }, []);

  const setValue = useCallback<LeadFormState["setValue"]>((field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }, []);

  const choose = useCallback<LeadFormState["choose"]>(
    (field, value) => {
      // Während und nach dem Absenden darf der Schnellstart im Hero nichts mehr verändern.
      if (isSending.current || status.type === "success") return;
      setValue(field, value);
      goTo(STEP_FIELDS.findIndex((fields) => fields.includes(field)) + 1, "forward");
    },
    [goTo, setValue, status.type],
  );

  const next = useCallback(() => {
    const found = validateFields(draft, STEP_FIELDS[step] ?? []);
    if (Object.keys(found).length > 0) setErrors(found);
    else if (step < LAST_STEP) goTo(step + 1, "forward");
    return found;
  }, [draft, goTo, step]);

  const back = useCallback(() => {
    if (step > 0 && !isSending.current) goTo(step - 1, "back");
  }, [goTo, step]);

  const submit = useCallback(
    async (website: string) => {
      if (isSending.current) return {};
      const found = validateFields(draft, STEP_FIELDS.flat());
      if (Object.keys(found).length > 0) {
        setErrors(found);
        return found;
      }

      // Gleicher Inhalt behält seine ID: Nach einem Timeout entsteht so kein doppelter Lead.
      const content = JSON.stringify(draft);
      if (attempt.current?.content !== content) attempt.current = { id: crypto.randomUUID(), content };

      isSending.current = true;
      setStatus({ type: "submitting" });
      const result = await submitLead(draft, attempt.current.id, website);
      isSending.current = false;

      if (result.ok) {
        setStatus({ type: "success" });
        return {};
      }
      setErrors(result.fieldErrors ?? {});
      setStatus({ type: "failed", code: result.code, message: result.message });
      return result.fieldErrors ?? {};
    },
    [draft],
  );

  const value = useMemo(
    () => ({ step, direction, draft, errors, status, setValue, choose, next, back, submit }),
    [step, direction, draft, errors, status, setValue, choose, next, back, submit],
  );
  return <LeadFormContext value={value}>{children}</LeadFormContext>;
}
