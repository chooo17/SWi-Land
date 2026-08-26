"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/gsap";

/**
 * A globe drawn as a point cloud, spinning slowly, spinnable by drag.
 *
 * Points sit on a Fibonacci sphere — successive points offset by the golden
 * angle — which distributes them evenly without the pole crowding a lat/long
 * grid produces. Back-facing points are dimmed in the fragment shader rather
 * than culled, so the sphere reads as transparent and volumetric at once.
 *
 * Colour comes from a uniform fed by CSS, so both themes work without a
 * second shader.
 */

const VERTEX = /* glsl */ `
  attribute vec3 position;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uSize;
  varying float vDepth;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    // 0 at the far side, 1 at the near side.
    vDepth = smoothstep(-1.0, 1.0, position.z * 0.0 + mv.z + 4.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (1.0 / -mv.z) * 40.0;
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec3 uColor;
  uniform vec3 uAccent;
  varying float vDepth;

  void main() {
    // Round the square point sprite off, or the globe looks like gravel.
    vec2 c = gl_PointCoord - 0.5;
    float d = dot(c, c);
    if (d > 0.25) discard;

    float front = smoothstep(0.35, 1.0, vDepth);
    // Accent only on the very front of the sphere. A linear blend across the
    // whole surface muddies two brand colours into a third one nobody chose.
    vec3 color = mix(uColor, uAccent, front * front * 0.35);
    gl_FragColor = vec4(color, mix(0.10, 0.95, front));
  }
`;

const COUNT = 2600;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function fibonacciSphere(count: number): Float32Array {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = GOLDEN_ANGLE * i;
    out[i * 3] = Math.cos(theta) * r;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = Math.sin(theta) * r;
  }
  return out;
}

export default function Globe({ className = "" }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    import("ogl")
      .then(({ Renderer, Camera, Transform, Geometry, Program, Mesh, Vec3 }) => {
        if (disposed) return;

        let renderer;
        try {
          renderer = new Renderer({ alpha: true, dpr: Math.min(window.devicePixelRatio, 2) });
        } catch {
          return;
        }

        const gl = renderer.gl;
        gl.canvas.classList.add("globe__canvas");
        el.appendChild(gl.canvas);

        const camera = new Camera(gl, { fov: 35 });
        camera.position.set(0, 0, 4);

        const scene = new Transform();
        const geometry = new Geometry(gl, {
          position: { size: 3, data: fibonacciSphere(COUNT) },
        });

        const program = new Program(gl, {
          vertex: VERTEX,
          fragment: FRAGMENT,
          transparent: true,
          depthTest: false,
          uniforms: {
            uSize: { value: 1.5 },
            uColor: { value: new Vec3(0.5, 0.5, 0.5) },
            uAccent: { value: new Vec3(0.9, 0.4, 0.1) },
          },
        });

        const points = new Mesh(gl, { geometry, program, mode: gl.POINTS });
        points.setParent(scene);

        const readColors = () => {
          const styles = getComputedStyle(el);
          const parse = (value: string, fallback: [number, number, number]) => {
            const n = value.match(/[\d.]+/g);
            if (!n || n.length < 3) return fallback;
            return [Number(n[0]) / 255, Number(n[1]) / 255, Number(n[2]) / 255] as [
              number,
              number,
              number,
            ];
          };
          const base = parse(styles.color, [0.5, 0.5, 0.5]);
          const accent = parse(styles.getPropertyValue("--globe-accent"), [0.9, 0.4, 0.1]);
          program.uniforms.uColor.value.set(...base);
          program.uniforms.uAccent.value.set(...accent);
        };

        const resize = () => {
          renderer.setSize(el.clientWidth, el.clientHeight);
          camera.perspective({ aspect: el.clientWidth / Math.max(1, el.clientHeight) });
          readColors();
        };
        resize();
        window.addEventListener("resize", resize);

        // Drag to spin. Momentum is a plain decay on the same velocity the
        // idle spin writes to, so a throw eases back into the ambient drift.
        const idle = prefersReducedMotion() ? 0 : 0.0022;
        let spin = idle;
        let tiltVelocity = 0;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const down = (e: PointerEvent) => {
          dragging = true;
          lastX = e.clientX;
          lastY = e.clientY;
          el.setPointerCapture(e.pointerId);
        };
        const move = (e: PointerEvent) => {
          if (!dragging) return;
          spin = (e.clientX - lastX) * 0.0006;
          tiltVelocity = (e.clientY - lastY) * 0.0006;
          lastX = e.clientX;
          lastY = e.clientY;
        };
        const up = () => {
          dragging = false;
        };

        el.addEventListener("pointerdown", down);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up);
        el.addEventListener("pointercancel", up);

        let onScreen = true;
        const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
        io.observe(el);

        const themeWatcher = new MutationObserver(readColors);
        themeWatcher.observe(document.documentElement, {
          attributes: true,
          attributeFilter: ["data-theme"],
        });

        let frame = 0;
        const loop = () => {
          frame = requestAnimationFrame(loop);
          if (!onScreen) return;

          if (!dragging) {
            spin += (idle - spin) * 0.03;
            tiltVelocity *= 0.92;
          }

          points.rotation.y += spin;
          points.rotation.x = Math.max(
            -0.6,
            Math.min(0.6, points.rotation.x + tiltVelocity)
          );

          renderer.render({ scene, camera });
        };
        frame = requestAnimationFrame(loop);

        cleanup = () => {
          cancelAnimationFrame(frame);
          io.disconnect();
          themeWatcher.disconnect();
          window.removeEventListener("resize", resize);
          el.removeEventListener("pointerdown", down);
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerup", up);
          el.removeEventListener("pointercancel", up);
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

  return <div ref={host} className={`globe ${className}`} aria-hidden />;
}
