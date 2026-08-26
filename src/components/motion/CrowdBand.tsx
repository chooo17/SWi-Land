import {
  WORK_COMMUNICATION_PATH,
  WORK_COMMUNICATION_VIEWBOX,
} from "@/components/illustration/WorkCommunication";

/**
 * A band of line-art figures at the foot of a section, in the manner of the
 * reference site's footer: flat, monochrome, overlapping, clipped by the bottom
 * edge so the row reads as continuing past the frame.
 *
 * Server component — a drawing needs no client bundle and no runtime.
 *
 * The figures are the imported "Work Communication" vector. That asset is a
 * single character, so a crowd built from it is the same person repeated; the
 * arrangement is what keeps that from reading as an accident. Every instance
 * differs in depth, scale, horizontal flip and vertical seat, and the rows are
 * treated differently rather than merely faded — depth is carried by scale,
 * seat height and ink weight together. Dropping more
 * assets from the same pack into `FIGURES` is the real fix, and costs one line
 * each.
 */

/**
 * Each entry is defined once in `<defs>` and referenced by `<use>`. Rendering
 * the figure as a component per instance put the same 20KB path into the
 * document 25 times and inflated the page to 623KB of markup.
 */
const FIGURES = [{ id: "swi-fig-work-comm", path: WORK_COMMUNICATION_PATH }];

const ROWS = [
  // `lift` raises a row up the frame: distant figures stand further back, so
  // they sit higher and are cropped less by the bottom edge.
  { count: 11, scale: 0.46, lift: 62, ink: 0.3, offset: 0.0 },
  { count: 8, scale: 0.66, lift: 32, ink: 0.5, offset: 0.45 },
  { count: 6, scale: 1, lift: 0, ink: 1, offset: 0.2 },
] as const;

/** Deterministic per-figure variation — the same crowd on every render. */
function vary(seed: number, salt: number) {
  const n = Math.sin(seed * 127.1 + salt * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export default function CrowdBand({ className = "" }: { className?: string }) {
  const [, , vbW, vbH] = WORK_COMMUNICATION_VIEWBOX.split(" ").map(Number);
  // One wide stage; figures are placed across it and the SVG scales to its
  // container, so the crowd stays proportional at any width.
  const W = 1600;
  // The band is short and wide, and the front row all but fills it — the
  // figures are meant to be cropped at the waist by the section edge, the way
  // the reference's crowd is.
  const H = 240;
  const BASE = 232;

  return (
    <div className={`crowd-band ${className}`} aria-hidden>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" focusable="false">
        <defs>
          {FIGURES.map((figure) => (
            <symbol key={figure.id} id={figure.id} viewBox={WORK_COMMUNICATION_VIEWBOX}>
              <path fill="currentColor" d={figure.path} />
            </symbol>
          ))}
        </defs>

        {ROWS.map((row, r) => (
          <g key={r} className="crowd-band__row">
            {Array.from({ length: row.count }, (_, i) => {
              const seed = r * 97 + i * 13 + 5;
              const figure = FIGURES[Math.floor(vary(seed, 0) * FIGURES.length)];

              // Even spacing plus jitter: packed, but not a comb.
              const t = (i + row.offset + (vary(seed, 6) - 0.5) * 0.5) / row.count;
              const w = vbW * (BASE / vbH) * row.scale;
              const h = BASE * row.scale;
              const x = t * (W + w) - w / 2;
              const y = H - h - row.lift + (vary(seed, 7) - 0.5) * 8;

              // Mirroring is the cheapest way to make one asset read as two.
              const flip = vary(seed, 8) > 0.5;

              return (
                <g
                  key={i}
                  transform={
                    flip
                      ? `translate(${(x + w).toFixed(1)} ${y.toFixed(1)}) scale(-1 1)`
                      : `translate(${x.toFixed(1)} ${y.toFixed(1)})`
                  }
                  style={{ opacity: row.ink }}
                >
                  <use href={`#${figure.id}`} width={w} height={h} />
                </g>
              );
            })}
          </g>
        ))}
      </svg>
    </div>
  );
}
