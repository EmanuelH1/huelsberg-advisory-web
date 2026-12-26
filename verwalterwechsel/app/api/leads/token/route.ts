import { getLeadSecret } from "@/lib/server/config";
import { createFormToken } from "@/lib/server/form-token";

export const dynamic = "force-dynamic";

export function GET() {
  const secret = getLeadSecret();
  const headers = { "Cache-Control": "no-store" };
  if (!secret) {
    console.error("LEAD_SECRET fehlt: Das Formular kann keine Anfragen annehmen.");
    return Response.json({ error: "unavailable" }, { status: 503, headers });
  }
  return Response.json({ token: createFormToken(secret) }, { headers });
}
