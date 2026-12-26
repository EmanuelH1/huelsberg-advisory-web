import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createFormToken } from "@/lib/server/form-token";

vi.mock("next/server", () => ({ after: (task: () => unknown) => task() }));
const { POST } = await import("@/app/api/leads/route");

const SECRET = "test-secret";
const freshId = () => crypto.randomUUID();

function submission(overrides: Record<string, unknown> = {}) {
  return {
    service: "weg",
    startTime: "asap",
    budget: "open",
    postalCode: "48301",
    name: "Erika Muster",
    email: "Erika@Example.org",
    phone: "02509 123456",
    consent: true,
    submissionId: freshId(),
    token: createFormToken(SECRET, Date.now() - 10_000),
    website: "",
    source: {},
    ...overrides,
  };
}

function post(body: unknown, headers: Record<string, string> = {}) {
  return POST(
    new Request("https://seite.test/api/leads", {
      method: "POST",
      headers: {
        host: "seite.test",
        origin: "https://seite.test",
        "content-type": "application/json",
        "x-real-ip": "203.0.113.7",
        ...headers,
      },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

const savedLeads = async () => JSON.parse(await readFile(".data/leads.json", "utf8"));

beforeEach(async () => {
  vi.unstubAllEnvs();
  for (const key of ["SUPABASE_URL", "SUPABASE_SECRET_KEY", "RESEND_API_KEY"]) vi.stubEnv(key, "");
  vi.stubEnv("LEAD_SECRET", SECRET);
  const directory = await mkdtemp(join(tmpdir(), "leads-"));
  process.chdir(directory);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("POST /api/leads", () => {
  it("speichert einen gültigen Lead ohne Klartext-IP und Token", async () => {
    const response = await post(submission());
    expect(response.status).toBe(201);
    const [lead] = await savedLeads();
    expect(lead).toMatchObject({ email: "erika@example.org", postalCode: "48301", service: "weg" });
    expect(lead.token).toBeUndefined();
    expect(JSON.stringify(lead)).not.toContain("203.0.113.7");
  });

  it.each([
    ["service", "unbekannt"],
    ["startTime", undefined],
    ["budget", ""],
    ["postalCode", "4830"],
    ["postalCode", "00123"],
    ["name", " "],
    ["email", "keine-mail"],
    ["phone", "abc"],
    ["phone", ""],
    ["consent", false],
  ])("lehnt %s=%s mit Feldmeldung ab", async (field, value) => {
    const response = await post(submission({ [field]: value }));
    expect(response.status).toBe(422);
    expect((await response.json()).fieldErrors[field]).toBeTruthy();
  });

  it("meldet beim Honeypot einen Fehler statt eines Schein-Erfolgs", async () => {
    const response = await post(submission({ website: "https://spam.test" }));
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({ ok: false, code: "spam" });
  });

  it.each([
    ["gefälscht", () => `${Date.now() - 10_000}.abc`],
    ["zu frisch", () => createFormToken(SECRET)],
    ["abgelaufen", () => createFormToken(SECRET, Date.now() - 25 * 3_600_000)],
    ["fremd signiert", () => createFormToken("anderes", Date.now() - 10_000)],
    ["leer", () => ""],
  ])("lehnt ein Token ab: %s", async (_name, token) => {
    const response = await post(submission({ token: token() }));
    expect(await response.json()).toMatchObject({ ok: false, code: "token" });
  });

  it("speichert Wiederholungen und Doppeleinsendungen nur einmal", async () => {
    const first = submission();
    expect((await post(first)).status).toBe(201);
    expect((await post(first)).status).toBe(201);
    expect((await post(submission())).status).toBe(409);
    expect(await savedLeads()).toHaveLength(1);
  });

  it("begrenzt auf fünf Anfragen je Stunde und Anschluss", async () => {
    for (let i = 0; i < 5; i++) expect((await post(submission({ email: `a${i}@example.org` }))).status).toBe(201);
    expect((await post(submission({ email: "a6@example.org" }))).status).toBe(429);
    expect((await post(submission({ email: "a6@example.org" }), { "x-real-ip": "198.51.100.1" })).status).toBe(201);
  });

  it("lehnt fremde Herkunft, defektes JSON und zu große Anfragen ab", async () => {
    expect((await post(submission(), { origin: "https://fremd.test" })).status).toBe(403);
    expect((await post("{kaputt")).status).toBe(422);
    expect((await post("x".repeat(10_001))).status).toBe(413);
  });

  it("meldet in Produktion ohne Datenbank ehrlich 503", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const response = await post(submission());
    expect(response.status).toBe(503);
    expect((await response.json()).ok).toBe(false);
  });

  it("behält den Lead, wenn die Benachrichtigung scheitert", async () => {
    vi.stubEnv("RESEND_API_KEY", "x");
    vi.stubEnv("LEAD_NOTIFY_FROM", "a@example.org");
    vi.stubEnv("LEAD_NOTIFY_TO", "b@example.org");
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("", { status: 500 }));
    expect((await post(submission())).status).toBe(201);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect((await savedLeads())[0].notifiedAt).toBeUndefined();
    fetchMock.mockRestore();
  });
});
