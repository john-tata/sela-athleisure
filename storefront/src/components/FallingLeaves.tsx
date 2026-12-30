import { useEffect, useRef } from "react";

type Props = {
  /** Season switch: set to false to turn the effect off. */
  enabled?: boolean;
  /** Number of leaves on a desktop-width hero (phones get about 60%). */
  count?: number;
  /** Sideways Harmattan wind, in pixels per second. */
  wind?: number;
  className?: string;
};

type Leaf = {
  x: number; y: number; size: number; color: string;
  fall: number; drift: number; angle: number; spin: number; phase: number;
};

const COLORS = ["#8a5a2b", "#b5651d", "#c68642", "#6f4e37", "#a0522d"];
const random = (min: number, max: number) => min + Math.random() * (max - min);

export default function FallingLeaves({
  enabled = true,
  count = 14,
  wind = 35,
  className = "",
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!enabled || !canvas || !ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let leaves: Leaf[] = [];
    let frame = 0;
    let last = 0;
    let onScreen = true;

    const makeLeaf = (): Leaf => ({
      x: random(0, width),
      y: random(-height, 0),
      size: random(12, 22),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      fall: random(25, 55),
      drift: random(0.6, 1.4),
      angle: random(0, Math.PI * 2),
      spin: random(-1.2, 1.2),
      phase: random(0, Math.PI * 2),
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const total = width < 640 ? Math.round(count * 0.6) : count;
      leaves = Array.from({ length: total }, makeLeaf);
    };

    const drawLeaf = (leaf: Leaf, time: number) => {
      const s = leaf.size;
      ctx.save();
      ctx.translate(leaf.x, leaf.y);
      ctx.rotate(leaf.angle);
      // Squash horizontally over time so the leaf looks like it is tumbling.
      ctx.scale(0.35 + 0.65 * Math.abs(Math.sin(time * 1.5 + leaf.phase)), 1);
      ctx.globalAlpha = 1;
      ctx.fillStyle = leaf.color;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.quadraticCurveTo(s * 0.8, -s * 0.2, 0, s);
      ctx.quadraticCurveTo(-s * 0.8, -s * 0.2, 0, -s);
      ctx.fill();
      ctx.strokeStyle = "rgba(60, 35, 15, 0.45)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.8);
      ctx.lineTo(0, s * 1.3);
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const time = now / 1000;
      const gust = 1 + 0.6 * Math.sin(time * 0.5);
      ctx.clearRect(0, 0, width, height);

      for (const leaf of leaves) {
        leaf.x += (wind * leaf.drift * gust + Math.sin(time * 2 + leaf.phase) * 20) * dt;
        leaf.y += leaf.fall * dt;
        leaf.angle += leaf.spin * dt;
        if (leaf.y > height + 20) {
          leaf.y = -20;
          leaf.x = random(0, width);
        }
        if (leaf.x > width + 20) leaf.x = -20;
        if (leaf.x < -20) leaf.x = width + 20;
        drawLeaf(leaf, time);
      }
      frame = requestAnimationFrame(tick);
    };

    const stop = () => cancelAnimationFrame(frame);

    const start = () => {
      stop();
      if (reducedMotion.matches) {
        ctx.clearRect(0, 0, width, height);
        return;
      }
      if (document.hidden || !onScreen) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    resize();
    start();

    const resizer = new ResizeObserver(() => {
      if (canvas.clientWidth !== width || canvas.clientHeight !== height) resize();
    });
    resizer.observe(canvas);

    const watcher = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      start();
    });
    watcher.observe(canvas);

    document.addEventListener("visibilitychange", start);
    reducedMotion.addEventListener("change", start);

    return () => {
      stop();
      resizer.disconnect();
      watcher.disconnect();
      document.removeEventListener("visibilitychange", start);
      reducedMotion.removeEventListener("change", start);
    };
  }, [enabled, count, wind]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-[5] overflow-hidden ${className}`}
    >
      {/* Subtle seasonal haze */}
<div className="absolute inset-0 bg-gradient-to-t from-amber-100/5 via-transparent to-transparent" />

{/* Animated leaves */}
<canvas
  ref={canvasRef}
  className="absolute inset-0 h-full w-full"
/>
    </div>
  );
}
