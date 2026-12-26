import "server-only";
import { createClient } from "@supabase/supabase-js";
import { CONSENT_TEXT, CONSENT_VERSION, type LeadSubmission } from "@/lib/lead-schema";
import { createFileStore } from "./file-store";

export type SaveResult = "created" | "replayed" | "duplicate" | "rate_limited";

export type NewLead = Omit<LeadSubmission, "token" | "website" | "consent"> & {
  dedupeHash: string;
  ipHash: string | null;
};

export interface LeadStore {
  save(lead: NewLead): Promise<SaveResult>;
  markNotified(submissionId: string): Promise<void>;
}

function createSupabaseStore(url: string, secretKey: string): LeadStore {
  const client = createClient(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const abortSignal = () => AbortSignal.timeout(8_000);

  return {
    async save(lead) {
      const { data, error } = await client
        .rpc("submit_lead", {
          p_submission_id: lead.submissionId,
          p_service: lead.service,
          p_start_time: lead.startTime,
          p_budget: lead.budget,
          p_postal_code: lead.postalCode,
          p_unit_count: lead.unitCount ?? null,
          p_name: lead.name,
          p_email: lead.email,
          p_phone: lead.phone,
          p_consent_version: CONSENT_VERSION,
          p_consent_text: CONSENT_TEXT,
          p_source: lead.source,
          p_dedupe_hash: lead.dedupeHash,
          p_ip_hash: lead.ipHash,
        })
        .abortSignal(abortSignal());
      if (error) throw new Error(`submit_lead: ${error.code} ${error.message}`);
      return data as SaveResult;
    },
    async markNotified(submissionId) {
      const { error } = await client
        .from("leads")
        .update({ notified_at: new Date().toISOString() })
        .eq("submission_id", submissionId)
        .abortSignal(abortSignal());
      if (error) throw new Error(`markNotified: ${error.code} ${error.message}`);
    },
  };
}

/** null = keine Datenbank verbunden. In Produktion wird dann ehrlich ein Fehler gemeldet. */
export function getLeadStore(): LeadStore | null {
  const { SUPABASE_URL, SUPABASE_SECRET_KEY, NODE_ENV } = process.env;
  if (SUPABASE_URL && SUPABASE_SECRET_KEY) return createSupabaseStore(SUPABASE_URL, SUPABASE_SECRET_KEY);
  return NODE_ENV === "production" ? null : createFileStore(".data/leads.json");
}
