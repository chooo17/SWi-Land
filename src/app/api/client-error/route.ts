import type { NextRequest } from "next/server";

/**
 * Receives browser errors from the reporter in the root layout and writes them
 * to the server log (journalctl -u swi-land), so a crash on a visitor's phone
 * can be read without that phone's dev tools. Capped in size; nothing stored.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const text = (await request.text()).slice(0, 4000);
  const ua = (request.headers.get("user-agent") || "").slice(0, 200);
  console.error(`[client-error] ${ua} :: ${text.replace(/\s+/g, " ")}`);
  return new Response(null, { status: 204 });
}
