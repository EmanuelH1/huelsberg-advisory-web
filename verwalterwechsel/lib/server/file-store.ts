import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { CONSENT_VERSION } from "@/lib/lead-schema";
import type { LeadStore, NewLead } from "./lead-store";

type StoredLead = NewLead & { createdAt: string; consentVersion: string; notifiedAt?: string };

const HOUR = 60 * 60 * 1000;

/** Nur für die lokale Vorschau ohne Datenbank. Spiegelt die Regeln von submit_lead() in Supabase. */
export function createFileStore(file: string): LeadStore {
  const read = async (): Promise<StoredLead[]> => {
    try {
      return JSON.parse(await readFile(file, "utf8"));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  };
  const write = async (leads: StoredLead[]) => {
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, JSON.stringify(leads, null, 2));
  };

  return {
    async save(lead) {
      const leads = await read();
      if (leads.some((l) => l.submissionId === lead.submissionId)) return "replayed";

      const within = (l: StoredLead, ms: number) => Date.now() - Date.parse(l.createdAt) < ms;
      if (leads.some((l) => l.dedupeHash === lead.dedupeHash && within(l, 24 * HOUR))) return "duplicate";
      if (lead.ipHash && leads.filter((l) => l.ipHash === lead.ipHash && within(l, HOUR)).length >= 5) {
        return "rate_limited";
      }

      await write([
        ...leads,
        { ...lead, createdAt: new Date().toISOString(), consentVersion: CONSENT_VERSION },
      ]);
      return "created";
    },
    async markNotified(submissionId) {
      const notifiedAt = new Date().toISOString();
      await write((await read()).map((l) => (l.submissionId === submissionId ? { ...l, notifiedAt } : l)));
    },
  };
}
