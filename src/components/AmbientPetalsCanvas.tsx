"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  kind: "mote" | "blossom" | "leaf";
  angle: number;
  spin: number;
}

export default function AmbientPetalsCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReduced) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const count = width < 768 ? 18 : 30;
    const particles: Particle[] = Array.from({ length: count }, (_, i) => {
      const kind: Particle["kind"] =
        i % 5 === 0 ? "leaf" : i % 3 === 0 ? "blossom" : "mote";
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r:
          kind === "leaf"
            ? 5 + Math.random() * 3.5
            : kind === "blossom"
            ? 4 + Math.random() * 3.5
            : 1.4 + Math.random() * 2.2,
        vx: (Math.random() - 0.5) * 0.22,
        vy: 0.14 + Math.random() * 0.26,
        alpha:
          kind === "leaf"
            ? 0.14 + Math.random() * 0.16
            : 0.16 + Math.random() * 0.26,
        phase: Math.random() * Math.PI * 2,
        kind,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.009,
      };
    });

    let lastScrollY = window.scrollY;
    let scrollBoost = 0;

    const onScroll = () => {
      const delta = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollBoost = Math.max(-1.8, Math.min(1.8, scrollBoost + delta * 0.008));
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    let t = 0;

    const render = () => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      t += 0.012;
      scrollBoost *= 0.93;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(t + p.phase) * 0.18;
        p.y += p.vy - scrollBoost * 0.7;
        p.angle += p.spin;

        if (p.y > height + 20) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x > width + 20) p.x = -20;
        if (p.x < -20) p.x = width + 20;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.globalAlpha = p.alpha;

        if (p.kind === "leaf") {
          // Subtle citrus leaf silhouette
          ctx.rotate(p.angle);
          ctx.fillStyle = "#3B6B46";
          ctx.beginPath();
          ctx.moveTo(-p.r, 0);
          ctx.quadraticCurveTo(0, -p.r * 0.65, p.r, 0);
          ctx.quadraticCurveTo(0, p.r * 0.65, -p.r, 0);
          ctx.fill();
        } else if (p.kind === "blossom") {
          // Sicilian lemon blossom petal
          ctx.rotate(p.angle);
          ctx.fillStyle = "#F3D34A";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r, p.r * 0.45, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Warm sunlit lemon pollen mote
          ctx.fillStyle = "#F7DF6E";
          ctx.beginPath();
          ctx.arc(0, 0, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-30 pointer-events-none"
    />
  );
}
