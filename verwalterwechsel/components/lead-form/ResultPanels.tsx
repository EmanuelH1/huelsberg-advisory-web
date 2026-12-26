"use client";

import { BUDGETS, SERVICES, START_TIMES, UNIT_COUNTS, labelOf } from "@/lib/lead-options";
import type { LeadDraft } from "@/lib/lead-schema";
import { SITE } from "@/lib/site";
import { CheckIcon } from "../ui";
import { useLeadForm } from "./LeadFormContext";

function summarize(draft: LeadDraft): [string, string][] {
  return [
    ["Leistung", labelOf(SERVICES, draft.service)],
    ["Start", labelOf(START_TIMES, draft.startTime)],
    ["Budget je Einheit und Monat", labelOf(BUDGETS, draft.budget)],
    ["Postleitzahl", draft.postalCode ?? "–"],
    ...(draft.unitCount ? [["Einheiten", labelOf(UNIT_COUNTS, draft.unitCount)] as [string, string]] : []),
    ["Name", draft.name ?? "–"],
    ["E-Mail", draft.email ?? "–"],
    ["Telefon", draft.phone ?? "–"],
  ];
}

export function SuccessPanel() {
  const { draft } = useLeadForm();
  return (
    <div role="status">
      <span className="grid size-16 animate-pop place-items-center rounded-full bg-brand text-white">
        <CheckIcon className="size-8" />
      </span>
      <h3 className="mt-5 text-2xl font-bold">Danke, Ihre Anfrage ist bei uns eingegangen.</h3>
      <p className="mt-2 text-mute">
        Wir melden uns persönlich bei Ihnen. Telefonisch erreichen Sie uns {SITE.phoneHours} unter{" "}
        <a href={SITE.phoneHref} className="font-semibold whitespace-nowrap text-brand-dark">{SITE.phoneLabel}</a>.
      </p>
      <dl className="mt-6 grid gap-x-6 gap-y-3 rounded-2xl bg-canvas p-5 sm:grid-cols-2">
        {summarize(draft).map(([term, value]) => (
          <div key={term} className="min-w-0">
            <dt className="text-sm text-mute">{term}</dt>
            <dd className="font-medium wrap-anywhere">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** Zeigt ehrlich, dass nichts angekommen ist, und bietet einen zweiten Weg mit vorbereiteten Angaben. */
export function FailurePanel() {
  const { status, draft } = useLeadForm();
  if (status.type !== "failed") return null;

  if (status.code === "duplicate") {
    return (
      <div role="alert" className="rounded-2xl bg-brand-tint p-5">
        <p className="font-semibold">{status.message}</p>
        <p className="mt-1 text-mute">
          Sie müssen nichts weiter tun, wir melden uns. Möchten Sie etwas ändern, rufen Sie uns an:{" "}
          <a href={SITE.phoneHref} className="font-semibold whitespace-nowrap text-brand-dark">{SITE.phoneLabel}</a>
        </p>
      </div>
    );
  }

  if (status.code === "invalid" || status.code === "token") {
    return <p role="alert" className="rounded-2xl bg-danger/8 p-5 font-semibold text-danger">{status.message}</p>;
  }

  const body = summarize(draft).map(([term, value]) => `${term}: ${value}`).join("\n");
  const mailto = `mailto:${SITE.email}?subject=${encodeURIComponent("Anfrage Hausverwaltung")}&body=${encodeURIComponent(body)}`;
  const button = "inline-flex min-h-11 items-center rounded-xl bg-danger px-4 font-semibold text-white transition hover:brightness-90";
  return (
    <div role="alert" className="rounded-2xl bg-danger/8 p-5">
      <p className="font-semibold text-danger">Ihre Anfrage ist noch nicht angekommen.</p>
      <p className="mt-1">{status.message} Versuchen Sie es erneut oder nutzen Sie einen dieser Wege. Ihre Angaben sind in der E-Mail schon vorbereitet.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={mailto} className={button}>Per E-Mail senden</a>
        <a href={SITE.phoneHref} className={button}>Anrufen: {SITE.phoneLabel}</a>
      </div>
    </div>
  );
}
