"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Hand, RotateCw } from "lucide-react";
import { LemonBranchIllustration } from "./SicilianLemonArt";

interface Milestone {
  id: string;
  time: string;
  title: string;
  subtitle: string;
  description: string;
  targetRx: number;
  targetRy: number;
}

const MILESTONES: Milestone[] = [
  {
    id: "cerimonia",
    time: "16h30",
    title: "A Cerimônia",
    subtitle: "Chegada às 16h00 · Votos sob a luz dourada",
    description:
      "Recebemos vocês a partir das 16h00 ao ar livre, cercados pela natureza, para dar início à cerimônia às 16h30 com a troca de votos e das alianças que selam nossa nova caminhada.",
    targetRx: 0.38,
    targetRy: 0.55,
  },
  {
    id: "recepcao",
    time: "18h00",
    title: "Jantar & Pista",
    subtitle: "Celebração até o último acorde",
    description:
      "Mesa posta em tons de linho, limão siciliano e folhas de oliveira, jantar afetivo e a trilha sonora escolhida com a ajuda de cada convidado.",
    targetRx: 0.28,
    targetRy: 2.35,
  },
];

interface RingFacet {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
  r: number;
  ringIndex: 0 | 1;
}

export default function WeddingRings3D() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [activeMilestone, setActiveMilestone] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);

  const stateRef = useRef({
    rx: 0.38,
    ry: 0.55,
    vx: 0,
    vy: 0.0055,
    targetRx: null as number | null,
    targetRy: null as number | null,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const selectMilestone = (idx: number) => {
    setActiveMilestone(idx);
    const m = MILESTONES[idx];
    stateRef.current.targetRx = m.targetRx;
    stateRef.current.targetRy = m.targetRy;
    stateRef.current.vx = 0;
    stateRef.current.vy = 0;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Precompute 3D torus points for two interlocked wedding bands
    const uSteps = 54;
    const vSteps = 12;
    const R = 1.05; // major radius
    const tube = 0.145; // band thickness

    const basePoints: {
      x: number;
      y: number;
      z: number;
      nx: number;
      ny: number;
      nz: number;
      ringIndex: 0 | 1;
    }[] = [];

    const buildRing = (
      ringIndex: 0 | 1,
      offsetX: number,
      tiltX: number,
      tiltZ: number
    ) => {
      const cx = Math.cos(tiltX);
      const sx = Math.sin(tiltX);
      const cz = Math.cos(tiltZ);
      const sz = Math.sin(tiltZ);

      for (let i = 0; i < uSteps; i++) {
        const u = (i / uSteps) * Math.PI * 2;
        const cu = Math.cos(u);
        const su = Math.sin(u);

        for (let j = 0; j < vSteps; j++) {
          const v = (j / vSteps) * Math.PI * 2;
          const cv = Math.cos(v);
          const sv = Math.sin(v);

          // Local torus position and normal
          const lx = (R + tube * cv) * cu;
          const ly = (R + tube * cv) * su;
          const lz = tube * sv;

          const lnx = cv * cu;
          const lny = cv * su;
          const lnz = sv;

          // Rotate around X
          const y1 = ly * cx - lz * sx;
          const z1 = ly * sx + lz * cx;
          const ny1 = lny * cx - lnz * sx;
          const nz1 = lny * sx + lnz * cx;

          // Rotate around Z
          const x2 = lx * cz - y1 * sz + offsetX;
          const y2 = lx * sz + y1 * cz;
          const nx2 = lnx * cz - ny1 * sz;
          const ny2 = lnx * sz + ny1 * cz;

          basePoints.push({
            x: x2,
            y: y2,
            z: z1,
            nx: nx2,
            ny: ny2,
            nz: nz1,
            ringIndex,
          });
        }
      }
    };

    // Ring 0 (Champagne Gold) & Ring 1 (Warm Ivory Platinum) interlocked
    buildRing(0, -0.52, 0.35, -0.25);
    buildRing(1, 0.52, -0.95, 0.32);

    // Delicate orbital halo motes
    const motes = Array.from({ length: 26 }, (_, idx) => ({
      angle: (idx / 26) * Math.PI * 2,
      radius: 1.72 + (idx % 3) * 0.16,
      yOffset: Math.sin(idx * 1.9) * 0.45,
      size: 1.1 + (idx % 3) * 0.7,
    }));

    let width = 360;
    let height = 360;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(260, rect.width);
      height = Math.max(260, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    // Subtle scroll-linked rotation velocity
    let lastScroll = window.scrollY;
    const onScroll = () => {
      const dy = window.scrollY - lastScroll;
      lastScroll = window.scrollY;
      if (!stateRef.current.dragging) {
        stateRef.current.vy += dy * 0.00012;
        stateRef.current.vy = Math.max(-0.04, Math.min(0.04, stateRef.current.vy));
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    let rafId = 0;
    let time = 0;

    const render = () => {
      time += 0.014;
      const st = stateRef.current;

      if (!st.dragging) {
        if (st.targetRx !== null && st.targetRy !== null) {
          st.rx += (st.targetRx - st.rx) * 0.06;
          st.ry += (st.targetRy - st.ry) * 0.06;
          if (
            Math.abs(st.targetRx - st.rx) < 0.004 &&
            Math.abs(st.targetRy - st.ry) < 0.004
          ) {
            st.targetRx = null;
            st.targetRy = null;
            st.vy = 0.0045;
          }
        } else {
          st.rx += st.vx;
          st.ry += st.vy;
          st.vx *= 0.94;
          // Gently return to serene continuous orbit
          st.vy += (0.0045 - st.vy) * 0.025;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const scale = Math.min(width, height) * 0.255;
      const fov = 4.6;

      // Soft warm Sicilian sunlit radial glow behind the rings
      const glow = ctx.createRadialGradient(
        cx,
        cy,
        scale * 0.15,
        cx,
        cy,
        scale * 2.1
      );
      glow.addColorStop(0, "rgba(243, 211, 74, 0.25)");
      glow.addColorStop(0.55, "rgba(232, 196, 58, 0.07)");
      glow.addColorStop(1, "rgba(21, 36, 26, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const cosX = Math.cos(st.rx);
      const sinX = Math.sin(st.rx);
      const cosY = Math.cos(st.ry);
      const sinY = Math.sin(st.ry);

      const projected: RingFacet[] = [];

      for (let i = 0; i < basePoints.length; i++) {
        const p = basePoints[i];
        // Rotate Y then X
        const x1 = p.x * cosY + p.z * sinY;
        const z1 = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z1 * sinX;
        const z2 = p.y * sinX + z1 * cosX;

        const nx1 = p.nx * cosY + p.nz * sinY;
        const nz1 = -p.nx * sinY + p.nz * cosY;
        const ny2 = p.ny * cosX - nz1 * sinX;
        const nz2 = p.ny * sinX + nz1 * cosX;

        const persp = fov / (fov - z2);
        projected.push({
          x: cx + x1 * scale * persp,
          y: cy + y2 * scale * persp,
          z: z2,
          nx: nx1,
          ny: ny2,
          nz: nz2,
          r: Math.max(1.5, 4.1 * persp * (scale / 95)),
          ringIndex: p.ringIndex,
        });
      }

      // Painter's algorithm back-to-front depth sort
      projected.sort((a, b) => a.z - b.z);

      // Key light & rim light vectors (normalized)
      const lx = -0.45;
      const ly = -0.65;
      const lz = 0.61;

      for (let i = 0; i < projected.length; i++) {
        const f = projected[i];
        const diff = Math.max(0, f.nx * lx + f.ny * ly + f.nz * lz);
        const rim = Math.max(0, f.nx * 0.5 + f.ny * 0.35 + f.nz * 0.78);
        const spec = Math.pow(Math.max(0, diff * 0.75 + rim * 0.45), 6);

        let rCol: number;
        let gCol: number;
        let bCol: number;

        if (f.ringIndex === 0) {
          // Sunlit Sicilian gold band
          rCol = Math.min(255, Math.round(168 + diff * 78 + spec * 68));
          gCol = Math.min(255, Math.round(138 + diff * 74 + spec * 66));
          bCol = Math.min(255, Math.round(42 + diff * 46 + spec * 72));
        } else {
          // Satin warm lemon-ivory gold band
          rCol = Math.min(255, Math.round(184 + diff * 62 + spec * 56));
          gCol = Math.min(255, Math.round(170 + diff * 62 + spec * 56));
          bCol = Math.min(255, Math.round(118 + diff * 60 + spec * 58));
        }

        ctx.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Floating delicate golden orbit dust
      for (const m of motes) {
        const a = m.angle + time * 0.35 + st.ry * 0.4;
        const mx = Math.cos(a) * m.radius;
        const mz = Math.sin(a) * m.radius;
        const my = m.yOffset + Math.sin(time + m.angle) * 0.08;

        const persp = fov / (fov - mz);
        const sx = cx + mx * scale * persp;
        const sy = cy + my * scale * persp;
        const alpha = Math.max(0.12, Math.min(0.7, (mz + 2) / 3.8));

        ctx.fillStyle = `rgba(243, 211, 74, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, m.size * persp, 0, Math.PI * 2);
        ctx.fill();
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

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    stateRef.current.dragging = true;
    stateRef.current.targetRx = null;
    stateRef.current.targetRy = null;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;
    setHasInteracted(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!stateRef.current.dragging) return;
    const dx = e.clientX - stateRef.current.lastX;
    const dy = e.clientY - stateRef.current.lastY;
    stateRef.current.lastX = e.clientX;
    stateRef.current.lastY = e.clientY;

    stateRef.current.ry += dx * 0.011;
    stateRef.current.rx += dy * 0.011;
    stateRef.current.vy = dx * 0.0024;
    stateRef.current.vx = dy * 0.0024;
  };

  const handlePointerUp = () => {
    stateRef.current.dragging = false;
  };

  const current = MILESTONES[activeMilestone];

  return (
    <section
      id="uniao"
      className="relative py-24 md:py-32 px-6 bg-[#18291E] text-[#FDFBF2] border-b border-[#2B4734] overflow-hidden"
    >
      {/* Subtle Sicilian lemon sprig accent */}
      <div className="pointer-events-none absolute -bottom-6 -right-8 opacity-25 hidden md:block">
        <LemonBranchIllustration className="w-60 h-auto" flip />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1.05fr_0.95fr] gap-12 lg:gap-16 items-center">
        {/* Interactive 3D Rings Stage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-center"
        >
          <div className="relative w-full max-w-[440px] aspect-square flex items-center justify-center rounded-full border border-[#F3D34A]/20 bg-[radial-gradient(circle_at_center,rgba(43,71,52,0.52)_0%,rgba(21,36,26,0)_72%)]">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
              aria-label="Alianças 3D interativas de Benjamin e Kimberly"
            />

            {/* Subtle Orbital Monogram Watermark */}
            <div className="pointer-events-none absolute bottom-5 inset-x-0 flex items-center justify-center">
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-[#15241A]/80 backdrop-blur-sm border border-[#F3D34A]/30 font-mono text-[9px] uppercase tracking-[0.22em] text-[#FBF3C9]">
                {hasInteracted ? (
                  <>
                    <RotateCw className="w-3 h-3 text-[#F3D34A]" />
                    Rotação 3D Livre
                  </>
                ) : (
                  <>
                    <Hand className="w-3 h-3 text-[#F3D34A]" />
                    Arraste para girar as alianças 3D
                  </>
                )}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Editorial Program & Story Column */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#F3D34A] mb-3">
            Escultura 3D — 10 de Abril de 2027
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#FDFBF2] leading-[1.08]">
            Duas Vidas, Um Só Elo
          </h2>
          <p className="mt-4 text-sm text-[#F7F1DA]/80 leading-relaxed">
            Gire as alianças com o dedo ou o mouse e navegue pelos momentos
            planejados para o nosso grande dia.
          </p>

          {/* Interactive Timeline Selector */}
          <div className="mt-8 grid grid-cols-2 gap-3">
            {MILESTONES.map((item, idx) => {
              const active = idx === activeMilestone;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectMilestone(idx)}
                  className={`py-3 px-2.5 text-left border transition-all duration-300 cursor-pointer ${
                    active
                      ? "bg-[#F3D34A] text-[#1D3224] border-[#F3D34A]"
                      : "bg-[#15241A]/55 text-[#F7F1DA] border-[#2B4734] hover:border-[#F3D34A]/60"
                  }`}
                >
                  <span
                    className={`block font-mono text-[10px] tracking-[0.2em] ${
                      active ? "text-[#1D3224]/75" : "text-[#F3D34A]"
                    }`}
                  >
                    {item.time}
                  </span>
                  <span className="block font-serif text-base sm:text-lg mt-0.5 leading-tight">
                    {item.title}
                  </span>
                </button>
              );
            })}
          </div>

          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 p-6 sm:p-7 bg-[#15241A]/75 border border-[#2B4734] border-l-2 border-l-[#F3D34A]"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#F3D34A]">
              {current.time} — {current.subtitle}
            </p>
            <p className="mt-3 text-sm text-[#FDFBF2]/85 leading-relaxed">
              {current.description}
            </p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
