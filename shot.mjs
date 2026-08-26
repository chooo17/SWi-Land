import { chromium } from "playwright";

const BASE = "http://localhost:3215";
const shots = [];

const browser = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium" });

async function capture(name, url, opts = {}) {
  const ctx = await browser.newContext({
    viewport: opts.viewport || { width: 1440, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: opts.reducedMotion || "no-preference",
    colorScheme: "light",
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });

  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(opts.wait ?? 3500);

  if (opts.scrollTo) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: "instant" }), opts.scrollTo);
    await page.waitForTimeout(2200);
  }

  const file = `/home/claude/shots/${name}.png`;
  await page.screenshot({ path: file, fullPage: !!opts.fullPage });
  shots.push({ name, errors });
  await ctx.close();
}

await capture("01-hero", `${BASE}/id`);
await capture("02-statement", `${BASE}/id`, { scrollTo: 1200 });
await capture("03-services", `${BASE}/id`, { scrollTo: 2400 });
await capture("04-work", `${BASE}/id`, { scrollTo: 3800 });
await capture("05-stats", `${BASE}/id`, { scrollTo: 5200 });
await capture("06-footer", `${BASE}/id`, { scrollTo: 7200 });
await capture("07-en-hero", `${BASE}/en`);
await capture("08-mobile", `${BASE}/id`, { viewport: { width: 390, height: 844 } });
await capture("09-reduced-motion", `${BASE}/id`, { reducedMotion: "reduce", wait: 1500 });
await capture("10-kontak", `${BASE}/id/kontak`);

// Measure the real document height and confirm the reveal layer actually ran.
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(`${BASE}/id`, { waitUntil: "networkidle" });
await page.waitForTimeout(3000);
const audit = await page.evaluate(() => ({
  docHeight: document.documentElement.scrollHeight,
  revealNodes: document.querySelectorAll("[data-reveal]").length,
  splitNodes: document.querySelectorAll("[data-split]").length,
  scrollTriggers: window.ScrollTrigger?.getAll?.().length ?? "n/a",
  lenisClass: document.documentElement.className,
  hiddenAfterInit: [...document.querySelectorAll("[data-reveal]")].filter(
    (e) => getComputedStyle(e).opacity === "0"
  ).length,
  font: getComputedStyle(document.body).fontFamily,
}));
await ctx.close();
await browser.close();

console.log(JSON.stringify({ audit, shots }, null, 1));
