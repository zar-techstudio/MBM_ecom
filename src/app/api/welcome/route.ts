import { getSession } from "@/lib/shop-api";
import { welcomeSeen } from "@/lib/extras-server";

/** POST /api/welcome (JSON): the signed-in member has scratched the welcome card; the ERP
 * remembers it so the card doesn't come back on another device. */
export async function POST(request: Request) {
  // JSON only, like /api/shop: a plain cross-site form can't send this.
  if (!request.headers.get("content-type")?.includes("application/json"))
    return Response.json({ error: "Bad request" }, { status: 415 });
  const s = await getSession();
  if (!s) return Response.json({ ok: false }, { status: 401 });
  return Response.json({ ok: await welcomeSeen(s).catch(() => false) }, { headers: { "Cache-Control": "no-store" } });
}
