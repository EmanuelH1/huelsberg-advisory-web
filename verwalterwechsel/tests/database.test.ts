import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getLeadStore, type NewLead } from "@/lib/server/lead-store";

/** Führt die echte Migration in einem eingebetteten Postgres aus, mit den Rollen von Supabase. */
const migration = await readFile(new URL("../supabase/migrations/0001_leads.sql", import.meta.url), "utf8");
let db: PGlite;

beforeEach(async () => {
  db = await PGlite.create();
  await db.exec(`
    create role anon; create role authenticated; create role service_role bypassrls;
    alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
    alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
    grant usage on schema public to anon, authenticated, service_role;
  `);
  await db.exec(migration);
  await db.exec("set role service_role");
});

/** Aufruf mit benannten Parametern, genau wie über die Supabase-API. */
function submit(overrides: Record<string, unknown> = {}) {
  return callSubmitLead({
    p_submission_id: crypto.randomUUID(), p_service: "weg", p_start_time: "asap", p_budget: "open",
    p_postal_code: "48301", p_unit_count: null, p_name: "Erika Muster", p_email: "erika@example.org",
    p_phone: "02509 123456", p_consent_version: "v1", p_consent_text: "Text", p_source: {},
    p_dedupe_hash: crypto.randomUUID(), p_ip_hash: null, ...overrides,
  });
}

async function callSubmitLead(args: Record<string, unknown>) {
  const names = Object.keys(args).map((name, i) => `${name} => $${i + 1}`).join(", ");
  const { rows } = await db.query<{ result: string }>(`select submit_lead(${names}) as result`, Object.values(args));
  return rows[0]!.result;
}

const count = async () => (await db.query<{ n: number }>("select count(*)::int as n from leads")).rows[0]!.n;

describe("submit_lead", () => {
  it("unterscheidet neu, wiederholt und doppelt", async () => {
    const lead = { p_submission_id: crypto.randomUUID(), p_dedupe_hash: "gleich" };
    expect(await submit(lead)).toBe("created");
    expect(await submit(lead)).toBe("replayed");
    expect(await submit({ p_dedupe_hash: "gleich" })).toBe("duplicate");
    expect(await count()).toBe(1);
    await db.query("update leads set created_at = now() - interval '25 hours'");
    expect(await submit({ p_dedupe_hash: "gleich" })).toBe("created");
  });

  it("begrenzt je IP-Prüfwert", async () => {
    for (let i = 0; i < 5; i++) expect(await submit({ p_ip_hash: "ip" })).toBe("created");
    expect(await submit({ p_ip_hash: "ip" })).toBe("rate_limited");
    expect(await submit({ p_ip_hash: "andere" })).toBe("created");
  });
});

describe("Zugriffsschutz", () => {
  it.each(["anon", "authenticated"])("sperrt %s vollständig aus", async (role) => {
    await submit();
    await db.exec(`reset role; set role ${role}`);
    await expect(db.query("select * from leads")).rejects.toThrow(/permission denied/);
    await expect(submit()).rejects.toThrow(/permission denied/);
    await expect(db.query("select purge_expired_leads()")).rejects.toThrow(/permission denied/);
  });
});

it("löscht abgelaufene Daten, behält aber gewonnene Kunden", async () => {
  await submit({ p_name: "Alt", p_ip_hash: "ip" });
  await submit({ p_name: "Kunde", p_ip_hash: "ip" });
  await db.exec(`
    update leads set created_at = now() - interval '7 months';
    update leads set status = 'gewonnen' where name = 'Kunde';
    reset role; select purge_expired_leads();
  `);
  const { rows } = await db.query("select name, ip_hash from leads");
  expect(rows).toEqual([{ name: "Kunde", ip_hash: null }]);
});

it("der Supabase-Client ruft submit_lead mit passenden Parametern auf", async () => {
  vi.stubEnv("SUPABASE_URL", "https://projekt.supabase.test");
  vi.stubEnv("SUPABASE_SECRET_KEY", "sb_secret_test");
  const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async (url, init) => {
    expect(String(url)).toBe("https://projekt.supabase.test/rest/v1/rpc/submit_lead");
    expect(new Headers(init?.headers).get("apikey")).toBe("sb_secret_test");
    return Response.json(await callSubmitLead(JSON.parse(String(init?.body))));
  });
  const lead: NewLead = {
    submissionId: crypto.randomUUID(), service: "miet", startTime: "later", budget: "25_35", postalCode: "48143",
    unitCount: "6_10", name: "Max Muster", email: "max@example.org", phone: "0251 123456",
    source: { utm_source: "test" }, dedupeHash: "d", ipHash: "i",
  };
  expect(await getLeadStore()!.save(lead)).toBe("created");
  fetchMock.mockRestore();
  vi.unstubAllEnvs();

  const { rows } = await db.query("select service, budget, unit_count, source, consent_version from leads");
  expect(rows).toEqual([
    { service: "miet", budget: "25_35", unit_count: "6_10", source: { utm_source: "test" }, consent_version: expect.any(String) },
  ]);
});
