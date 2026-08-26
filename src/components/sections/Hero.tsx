import type { Dictionary } from "@/i18n/get-dictionary";
import ScrambleText from "@/components/motion/ScrambleText";

/**
 * The hero occupies exactly one screen, on every device.
 *
 * It is a three-band flex column — meta, headline, cue — pinned to the top,
 * middle and bottom of `100svh` rather than a stack of `vh` margins. Margins
 * cannot know how tall the type in between turned out to be, which is how the
 * previous version ended up 1264px tall inside a 900px viewport; `justify-
 * between` distributes whatever is left over instead of assuming it.
 *
 * `svh`, not `vh`: mobile browser chrome collapses on scroll, and `vh` would
 * make the hero jump by roughly its own toolbar height while the intro is
 * still animating.
 */
export default function Hero({ t }: { t: Dictionary }) {
  return (
    <section className="relative flex min-h-[100svh] flex-col overflow-hidden pt-[max(6rem,14svh)] pb-[max(1.5rem,4svh)]">
      {/* Fixed watermark pair — the device that anchors the reference site's
          composition. Purely decorative, so it never reaches assistive tech. */}
      <div
        aria-hidden
        className="pointer-events-none fixed inset-x-0 top-1/2 z-0 hidden -translate-y-1/2 justify-between px-[clamp(0.5rem,2vw,2rem)] md:flex"
      >
        <span className="t-display leading-none text-[var(--watermark)]">solution</span>
        <span className="t-display leading-none text-[var(--watermark)]">infotech</span>
      </div>

      <div className="shell relative z-10 flex flex-1 flex-col justify-between gap-[clamp(2rem,5svh,4rem)]">
        {/* ---- Band 1: the meta row ---------------------------------------- */}
        <div className="grid-12 items-start">
          <p className="t-meta col-span-6 md:col-span-3">
            <ScrambleText as="span" className="block" delay={120}>
              {t.hero.eyebrow}
            </ScrambleText>
            <ScrambleText as="span" className="block text-muted" delay={220}>
              PT Solution Web Infotech
            </ScrambleText>
          </p>

          <p className="t-meta col-span-6 md:col-span-3 md:col-start-4">
            {t.hero.role.split("\n").map((line, i) => (
              <ScrambleText key={line} as="span" className="block" delay={320 + i * 90}>
                {line}
              </ScrambleText>
            ))}
          </p>
        </div>

        {/* ---- Band 2: the name and the claim ------------------------------ */}
        <div className="flex flex-col gap-[clamp(1.5rem,4svh,3.5rem)]">
          <h1 className="border-l border-[var(--hairline)] pl-[clamp(0.75rem,3vw,3rem)]">
            {/* The longest string on the page, so it gets the longest decode —
                it is what the eye lands on while the rest is still settling. */}
            <ScrambleText as="span" className="t-display block" duration={1400} delay={420}>
              {t.hero.company.replace("\n", " ")}
            </ScrambleText>
          </h1>

          <div data-skew>
            {t.hero.headline.map((line, i) => (
              <ScrambleText
                key={line}
                as="span"
                className="t-h1 block"
                duration={900}
                delay={700 + i * 110}
                style={{ marginLeft: `${(i % 3) * 1.5}rem` }}
              >
                {line}
              </ScrambleText>
            ))}
          </div>
        </div>

        {/* ---- Band 3: the scroll cue -------------------------------------- */}
        <div className="flex items-center gap-3" data-reveal="clip-left" data-delay="0.5">
          <span className="t-meta text-muted">{t.hero.scroll}</span>
          <span className="block h-px w-[clamp(2.5rem,6vw,4rem)] bg-[var(--accent)]" />
        </div>
      </div>
    </section>
  );
}
