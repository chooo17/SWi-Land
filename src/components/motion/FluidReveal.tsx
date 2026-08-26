"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * Ink the cursor pushes through the page.
 *
 * The reference runs a full Navier–Stokes solver. This is the same idea at a
 * fraction of the cost: one ping-ponged "dye" buffer the pointer injects into,
 * advected each frame by a curl-noise velocity field and faded slightly.
 *
 * It paints rather than uncovers. An earlier pass made this an opaque cover in
 * the page colour that the cursor wiped away — but the only thing behind it
 * was an 8%-alpha watermark, so a wipe changed at most 8% of one channel and
 * the whole effect was invisible. Dye now carries its own colour and its own
 * alpha, so it reads on any ground.
 *
 * Mounted once in the layout as a fixed, viewport-sized layer, so the trail
 * follows the cursor over every section of every page rather than living in
 * one band at the top.
 *
 * That forces it *above* the content rather than behind it. Sections paint
 * their own opaque grounds at z-index 10 — the alternation the section morphs
 * depend on — so a layer underneath them would be covered everywhere except
 * the few gaps between. Sitting above is the only place it can be seen from,
 * and is why the density is dialled down: see `--fluid-opacity`.
 *
 * Colours come from CSS variables, which keeps both themes correct with no
 * shader changes.
 *
 * Desktop only, and skipped entirely under reduced motion or when the context
 * cannot be created — the page stands on its own without it.
 */

const VERTEX = /* glsl */ `
  attribute vec2 uv;
  attribute vec2 position;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

// Advect the previous frame along a curl-noise field, decay it, then add the
// pointer stamp. One pass does transport, dissipation and injection together.
const FLUID = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tPrev;
  uniform vec2 uPointer;
  uniform vec2 uPointerPrev;
  uniform vec2 uVelocity;
  uniform float uSpeed;
  uniform float uAspect;
  uniform float uTime;
  uniform float uRadius;
  uniform float uActive;

  vec2 hash(vec2 p) {
    p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
    return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(dot(hash(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
          dot(hash(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
      mix(dot(hash(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
          dot(hash(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
      u.y);
  }

  // Gradient of the noise field, rotated 90° — divergence-free by construction,
  // which is what makes the motion swirl instead of pooling.
  vec2 curl(vec2 p) {
    float e = 0.02;
    float nx = noise(vec2(p.x, p.y + e)) - noise(vec2(p.x, p.y - e));
    float ny = noise(vec2(p.x + e, p.y)) - noise(vec2(p.x - e, p.y));
    return vec2(nx, -ny) / (2.0 * e);
  }

  // Distance to the segment the cursor swept this frame, not to a single
  // point. At speed a per-frame point stamp lays down beads with gaps between
  // them; measuring against the whole segment draws one continuous stroke.
  float distToSegment(vec2 p, vec2 a, vec2 b) {
    vec2 ab = b - a;
    float len = dot(ab, ab);
    float t = len > 0.0 ? clamp(dot(p - a, ab) / len, 0.0, 1.0) : 0.0;
    return distance(p, a + ab * t);
  }

  void main() {
    vec2 p = vUv;
    vec2 flow = curl(p * 3.0 + uTime * 0.06) * 0.0016;
    // The cursor drags the dye it has already laid down, so the trail keeps
    // moving in the direction of the hand after the stamp has passed.
    flow += uVelocity * 0.09;

    float dye = texture2D(tPrev, p - flow).r * 0.963;

    // Aspect-correct so the brush stays round on a wide canvas.
    vec2 pa = vec2(p.x * uAspect, p.y);
    vec2 a = vec2(uPointerPrev.x * uAspect, uPointerPrev.y);
    vec2 b = vec2(uPointer.x * uAspect, uPointer.y);

    float dist = distToSegment(pa, a, b);
    // A faster hand opens the brush and pushes more dye — the reveal reads as
    // something the cursor is doing, not something playing on its own.
    float radius = uRadius * (1.0 + uSpeed * 1.1);
    float stamp = exp(-(dist * dist) / (radius * radius)) * uActive;

    gl_FragColor = vec4(min(dye + stamp * (0.09 + uSpeed * 0.34), 1.0), 0.0, 0.0, 1.0);
  }
`;

// Turn dye into visible ink. Two smoothsteps: one for how much ink is there at
// all, one for how concentrated it is — the core takes the accent colour while
// the thin outer wash stays near the text colour, which is what gives the trail
// a wet edge instead of a uniform blob.
const COMPOSITE = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D tDye;
  uniform vec3 uColor;
  uniform vec3 uAccent;
  uniform float uOpacity;

  void main() {
    float dye = texture2D(tDye, vUv).r;

    float body = smoothstep(0.05, 0.46, dye);
    if (body <= 0.001) discard;

    float core = smoothstep(0.30, 0.85, dye);
    vec3 ink = mix(uColor, uAccent, core);

    // Premultiplied, matching the context created below. Emitting straight
    // colour here instead is the kind of mistake that still draws something:
    // the blend function writes ink * alpha into the buffer, the browser then
    // composites that as though it were straight colour, and the ink's own
    // alpha gets applied a second time. What survives is a neutral darkening
    // that barely carries the colour — the trail goes grey whatever colour
    // uColor is set to.
    float alpha = body * uOpacity;
    gl_FragColor = vec4(ink * alpha, alpha);
  }
`;

export default function FluidReveal({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (prefersReducedMotion()) return;
    if (!window.matchMedia("(min-width: 992px) and (hover: hover)").matches) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    // Loaded on demand: this is decoration, and it should never sit in the
    // bundle that the first paint waits on.
    import("ogl")
      .then(({ Renderer, Program, Mesh, Triangle, RenderTarget, Vec2, Vec3 }) => {
        if (disposed) return;

        let renderer;
        try {
          // `premultipliedAlpha` defaults to false in ogl, which also picks the
          // blend function the fragment shader has to match. See the composite
          // shader: the two have to agree or the ink loses its colour.
          renderer = new Renderer({ alpha: true, dpr: 1, premultipliedAlpha: true });
        } catch {
          return; // no WebGL — the layer beneath is already correct
        }

        const gl = renderer.gl;
        gl.canvas.classList.add("fluid__canvas");
        el.appendChild(gl.canvas);

        // The simulation runs at a fraction of screen resolution. Dye is a
        // blurry field; nobody can tell, and it costs a quarter of the fill.
        const SIM = 0.25;

        // The composite pass is drawn smaller than the element and stretched
        // back up by CSS. Its cost is per fragment, and covering the viewport
        // is roughly four times the area the old hero-sized layer covered, so
        // this is where a page-wide layer either stays cheap or does not. The
        // thing being stretched is a soft dye field with no edges to soften, so
        // 0.6 costs nothing visible.
        const PAINT = 0.6;
        const makeTarget = () =>
          new RenderTarget(gl, {
            width: Math.max(2, Math.round(el.clientWidth * SIM)),
            height: Math.max(2, Math.round(el.clientHeight * SIM)),
            type: gl.UNSIGNED_BYTE,
          });

        let read = makeTarget();
        let write = makeTarget();

        const geometry = new Triangle(gl);
        const pointer = new Vec2(0.5, 0.5);
        const pointerPrev = new Vec2(0.5, 0.5);
        const velocity = new Vec2(0, 0);

        const fluid = new Program(gl, {
          vertex: VERTEX,
          fragment: FLUID,
          uniforms: {
            tPrev: { value: read.texture },
            uPointer: { value: pointer },
            uPointerPrev: { value: pointerPrev },
            uVelocity: { value: velocity },
            uSpeed: { value: 0 },
            uAspect: { value: 1 },
            uTime: { value: 0 },
            uRadius: { value: 0.085 },
            uActive: { value: 0 },
          },
        });

        const composite = new Program(gl, {
          vertex: VERTEX,
          fragment: COMPOSITE,
          transparent: true,
          uniforms: {
            tDye: { value: read.texture },
            uColor: { value: new Vec3(0, 0, 0) },
            uAccent: { value: new Vec3(1, 0.4, 0.1) },
            // Set from `--fluid-opacity` below. Well under 1 either way: ink
            // dense enough to read as a shape would fight the type it shares
            // the screen with.
            uOpacity: { value: 0.34 },
          },
        });

        const fluidMesh = new Mesh(gl, { geometry, program: fluid });
        const compositeMesh = new Mesh(gl, { geometry, program: composite });

        // `color` is the wash and `--fluid-accent` the core; both come from the
        // theme so the ink follows a theme switch with no shader involvement.
        const readInkColors = () => {
          const styles = getComputedStyle(el);
          const apply = (target: { set: (r: number, g: number, b: number) => void }, value: string) => {
            const raw = value.trim();

            // A custom property comes back as authored — `#ff6615`, not
            // `rgb(...)`, which only `color` is resolved into. Reading digits
            // out of a hex string finds one run and quietly leaves the uniform
            // at its default, so the accent silently stopped following the
            // theme.
            const hex = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
            if (hex) {
              const h = hex[1];
              const wide = h.length === 6;
              const at = (i: number) =>
                parseInt(wide ? h.slice(i * 2, i * 2 + 2) : h[i] + h[i], 16) / 255;
              target.set(at(0), at(1), at(2));
              return;
            }

            const parsed = raw.match(/[\d.]+/g);
            if (!parsed || parsed.length < 3) return;
            target.set(
              Number(parsed[0]) / 255,
              Number(parsed[1]) / 255,
              Number(parsed[2]) / 255
            );
          };
          apply(composite.uniforms.uColor.value, styles.color);
          apply(composite.uniforms.uAccent.value, styles.getPropertyValue("--fluid-accent"));

          // Density belongs with the colours: a layer painting over the page
          // needs a lighter hand than one tucked behind a single headline, and
          // that is a styling decision, not a shader one.
          const density = parseFloat(styles.getPropertyValue("--fluid-opacity"));
          if (!Number.isNaN(density)) composite.uniforms.uOpacity.value = density;
        };

        const resize = () => {
          renderer.setSize(
            Math.max(2, Math.round(el.clientWidth * PAINT)),
            Math.max(2, Math.round(el.clientHeight * PAINT))
          );
          // `setSize` also writes the CSS size inline, which would pin the
          // canvas to the reduced buffer and leave the rest of the element
          // unpainted. The buffer is what shrinks; the element it fills is not.
          gl.canvas.style.width = "100%";
          gl.canvas.style.height = "100%";
          fluid.uniforms.uAspect.value = el.clientWidth / Math.max(1, el.clientHeight);
          read = makeTarget();
          write = makeTarget();
          readInkColors();
        };
        resize();

        // Bound to the window, not to this element.
        //
        // The cover sits under the hero's own content, so a listener on the
        // canvas only ever hears about the strips of it that nothing else
        // covers — which is why the effect used to appear at the top and
        // bottom and nowhere in between. Listening globally and converting to
        // canvas-local coordinates makes the whole surface live, whatever is
        // stacked above it.
        let last = { x: 0.5, y: 0.5 };
        let lastTime = performance.now();
        let inside = false;
        let moveCount = 0;

        const onMove = (e: PointerEvent) => {
          moveCount += 1;
          const r = el.getBoundingClientRect();
          if (r.width <= 0 || r.height <= 0) return;

          const x = (e.clientX - r.left) / r.width;
          const y = 1 - (e.clientY - r.top) / r.height;

          // Outside the canvas: hold the last position and stop injecting, so
          // the cursor cannot paint through the section's edges.
          const within = x >= 0 && x <= 1 && y >= 0 && y <= 1;
          if (!within) {
            inside = false;
            fluid.uniforms.uActive.value = 0;
            return;
          }

          const now = performance.now();
          const dt = Math.max(1, now - lastTime);
          lastTime = now;

          // Re-entering after being outside must not draw a stroke across the
          // whole canvas from wherever the cursor last was.
          if (!inside) {
            last = { x, y };
            pointerPrev.set(x, y);
            inside = true;
          } else {
            pointerPrev.set(last.x, last.y);
          }

          const dx = x - last.x;
          const dy = y - last.y;

          // Canvas-widths per second, capped — one flick should not white out
          // the whole cover.
          const speed = Math.min(1, (Math.hypot(dx, dy) / dt) * 1000 * 0.45);

          velocity.set(dx, dy);
          fluid.uniforms.uSpeed.value = speed;
          pointer.set(x, y);
          last = { x, y };
          fluid.uniforms.uActive.value = 1;
          wake();
        };

        const onLeaveWindow = () => {
          inside = false;
          fluid.uniforms.uActive.value = 0;
        };

        window.addEventListener("pointermove", onMove, { passive: true });
        document.addEventListener("pointerleave", onLeaveWindow);
        window.addEventListener("resize", resize);

        // Pause off-screen: an idle fluid sim is pure battery drain.
        let onScreen = true;
        const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
        io.observe(el);

        const themeWatcher = new MutationObserver(readInkColors);
        themeWatcher.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        // Opt-in diagnostics: `?fluiddebug` publishes the live simulation state
        // so the effect can be inspected from the outside without guessing at
        // closure variables.
        const debug =
          typeof location !== "undefined" && location.search.includes("fluiddebug");
        if (debug) {
          (window as unknown as Record<string, unknown>).__fluid = () => ({
            moves: moveCount,
            canvas: [gl.canvas.width, gl.canvas.height],
            host: [el.clientWidth, el.clientHeight],
            pointer: [pointer.x, pointer.y],
            prev: [pointerPrev.x, pointerPrev.y],
            speed: fluid.uniforms.uSpeed.value,
            active: fluid.uniforms.uActive.value,
            aspect: fluid.uniforms.uAspect.value,
            ink: [...composite.uniforms.uColor.value],
            onScreen,
          });
        }

        // Energy tracks whether there is anything left to draw. The pointer
        // tops it up; it decays a little faster than the dye does. Once it is
        // spent the loop keeps ticking but does no GL work at all — which is
        // the difference between a full-viewport redraw every frame forever
        // and one only while the cursor is actually pushing ink around.
        let energy = 0;
        const wake = () => {
          energy = 1;
        };

        let frame = 0;
        const loop = (time: number) => {
          frame = requestAnimationFrame(loop);
          if (!onScreen) return;

          energy *= 0.97;
          if (energy < 0.002 && fluid.uniforms.uActive.value < 0.002) return;

          fluid.uniforms.uTime.value = time * 0.001;
          fluid.uniforms.tPrev.value = read.texture;
          renderer.render({ scene: fluidMesh, target: write });

          const swap = read;
          read = write;
          write = swap;

          composite.uniforms.tDye.value = read.texture;
          renderer.render({ scene: compositeMesh });

          // A still cursor stops injecting within a few frames, so the trail
          // dissipates instead of burning a permanent hole where it stopped.
          velocity.set(velocity.x * 0.9, velocity.y * 0.9);
          fluid.uniforms.uSpeed.value *= 0.88;
          fluid.uniforms.uActive.value *= 0.9;
        };
        frame = requestAnimationFrame(loop);

        cleanup = () => {
          cancelAnimationFrame(frame);
          io.disconnect();
          themeWatcher.disconnect();
          window.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerleave", onLeaveWindow);
          window.removeEventListener("resize", resize);
          gl.canvas.remove();
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        };
      })
      .catch(() => {});

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return <div ref={host} className={`fluid ${className}`} aria-hidden />;
}
