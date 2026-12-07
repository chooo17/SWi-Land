import { promises as fs } from "fs";
import path from "path";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Visitor counter. One visit = one browser on one day (Asia/Jakarta): the
 * first page view of the day sets a cookie that lasts until midnight, and
 * later views only read the totals. Crawlers and link previews are not counted.
 *
 * Counts live in a JSON file outside the build (`.data/` in the app folder,
 * gitignored, so redeploys keep it; override with VISITS_FILE). The app runs
 * as a single process, so a promise chain is enough to serialise writes, and
 * each write goes to a temp file renamed over the old one.
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FILE = process.env.VISITS_FILE || path.join(process.cwd(), ".data", "visits.json");
const COOKIE = "swi_visit";
const KEEP_DAYS = 90;
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|telegram|curl|wget|python|headless|lighthouse|monitor/i;

type Store = { total: number; days: Record<string, number> };

let queue: Promise<unknown> = Promise.resolve();

function today(): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());
}

async function read(): Promise<Store> {
  try {
    const data = JSON.parse(await fs.readFile(FILE, "utf8")) as Partial<Store>;
    return { total: Number(data.total) || 0, days: data.days ?? {} };
  } catch {
    return { total: 0, days: {} };
  }
}

async function write(store: Store): Promise<void> {
  const keys = Object.keys(store.days).sort();
  for (const k of keys.slice(0, Math.max(0, keys.length - KEEP_DAYS))) delete store.days[k];
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(store));
  await fs.rename(tmp, FILE);
}

function body(store: Store, day: string) {
  return { total: store.total, today: store.days[day] ?? 0 };
}

export async function GET() {
  const store = await read();
  return NextResponse.json(body(store, today()), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const day = today();
  const ua = request.headers.get("user-agent") || "";
  const counted = request.cookies.get(COOKIE)?.value === day || !ua || BOT.test(ua);

  const run = queue.then(async () => {
    const store = await read();
    if (!counted) {
      store.total += 1;
      store.days[day] = (store.days[day] ?? 0) + 1;
      await write(store);
    }
    return store;
  });
  queue = run.catch(() => undefined);

  let store: Store;
  try {
    store = await run;
  } catch {
    store = await read();
  }

  const res = NextResponse.json(body(store, day), { headers: { "Cache-Control": "no-store" } });
  if (!counted) {
    // Expires at the next Jakarta midnight (UTC+7, no DST).
    const [y, m, d] = day.split("-").map(Number);
    const expires = new Date(Date.UTC(y, m - 1, d + 1) - 7 * 3600 * 1000);
    res.cookies.set(COOKIE, day, { expires, path: "/", sameSite: "lax", httpOnly: true });
  }
  return res;
}
