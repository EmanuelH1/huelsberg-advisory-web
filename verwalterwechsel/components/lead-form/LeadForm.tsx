"use client";

import { useEffect, useRef, type FormEvent } from "react";
import type { FieldErrors } from "@/lib/lead-schema";
import { ArrowIcon, FORM_CARD_ID, buttonPrimary } from "../ui";
import { useLeadForm } from "./LeadFormContext";
import { FailurePanel, SuccessPanel } from "./ResultPanels";
import { STEPS, STEP_TITLE_ID } from "./steps";

export function LeadForm() {
  const { step, direction, status, next, back, submit } = useLeadForm();
  const card = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const isFirstRender = useRef(true);

  const isLastStep = step === STEPS.length - 1;
  const isSubmitting = status.type === "submitting";
  const isDone = status.type === "success";
  const current = STEPS[step]!;

  // Nach jedem Wechsel zur neuen Frage führen, auch für Tastatur und Screenreader.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    title.current?.focus({ preventScroll: true });
    const top = card.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) card.current?.scrollIntoView();
  }, [step, isDone]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const errors = isLastStep ? await submit(honeypot.current?.value ?? "") : next();
    focusFirstError(form, errors);
  }

  return (
    <div ref={card} id={FORM_CARD_ID} className="scroll-mt-5 rounded-3xl border border-line bg-white p-5 shadow-xl shadow-ink/5 sm:p-8">
      {isDone ? (
        <SuccessPanel />
      ) : (
        <form noValidate onSubmit={handleSubmit}>
          <Progress current={step + 1} total={STEPS.length} />
          <div key={step} className={direction === "forward" ? "animate-step-forward" : "animate-step-back"}>
            <h3 ref={title} id={STEP_TITLE_ID} tabIndex={-1} className="text-2xl leading-tight font-bold outline-none">
              {current.title}
            </h3>
            <p className="mt-1 mb-5 text-mute">{current.hint}</p>
            {current.content}
          </div>

          {/* Für Menschen unsichtbar. Nur Bots füllen dieses Feld aus. */}
          <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
            <label>
              Nicht ausfüllen
              <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
            </label>
          </div>

          {status.type === "failed" && <div className="mt-6"><FailurePanel /></div>}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <button
                type="button"
                onClick={back}
                disabled={isSubmitting}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 font-medium text-mute transition hover:text-ink disabled:opacity-50"
              >
                <ArrowIcon className="size-4 rotate-180" />
                Zurück
              </button>
            ) : (
              <span />
            )}
            <button type="submit" disabled={isSubmitting} className={buttonPrimary}>
              {isSubmitting && (
                <span aria-hidden="true" className="size-5 animate-spin rounded-full border-3 border-white/40 border-t-white" />
              )}
              {isSubmitting ? "Wird gesendet …" : isLastStep ? "Unverbindlich anfragen" : "Weiter"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function Progress({ current, total }: { current: number; total: number }) {
  return (
    <div className="mb-6">
      <p className="mb-2 text-sm font-semibold text-brand-dark">Frage {current} von {total}</p>
      <div
        role="progressbar"
        aria-label="Fortschritt im Fragebogen"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={current}
        className="h-2 overflow-hidden rounded-full bg-line/50"
      >
        <div
          className="h-full origin-left rounded-full bg-brand transition-transform duration-500 ease-out"
          style={{ transform: `scaleX(${current / total})` }}
        />
      </div>
    </div>
  );
}

function focusFirstError(form: HTMLFormElement, errors: FieldErrors) {
  const invalid = [...form.elements].find(
    (element) => element instanceof HTMLInputElement && errors[element.name as keyof FieldErrors],
  );
  if (invalid instanceof HTMLElement) invalid.focus();
}
