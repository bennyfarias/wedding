"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Calendar, Clock, MapPin } from "lucide-react";

export default function InteractiveEnvelope3D() {
  const [opened, setOpened] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (opened) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 14, ry: x * 18 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  return (
    <section
      id="convite"
      className="relative py-28 md:py-36 px-6 bg-[#F6F3EC] border-b border-[#DFD7C8] overflow-hidden"
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#8A7355] mb-3">
            Interação 01 — Papelaria Digital 3D
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1C2621]">
            O Convite Oficial
          </h2>
          <p className="mt-4 text-sm text-[#6A635A] leading-relaxed">
            {opened
              ? "Com a bênção de nossas famílias, convidamos você para celebrar o início da nossa história."
              : "Toque no selo de cera para abrir o envelope e revelar os detalhes da celebração."}
          </p>
        </div>

        {/* 3D Envelope Stage */}
        <div className="flex flex-col items-center justify-center perspective-1600">
          <motion.div
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            animate={{
              rotateX: opened ? 0 : tilt.rx,
              rotateY: opened ? 0 : tilt.ry,
            }}
            transition={{ type: "spring", stiffness: 140, damping: 18 }}
            className="relative w-full max-w-[540px] h-[360px] sm:h-[400px] preserve-3d"
          >
            {/* Envelope Back */}
            <div className="absolute inset-0 bg-[#E6DEC9] border border-[#CBBFA8] shadow-[0_30px_70px_-20px_rgba(28,38,33,0.28)]" />

            {/* Inner Cotton Invitation Card */}
            <motion.div
              initial={false}
              animate={{
                y: opened ? -110 : 12,
                scale: opened ? 1.02 : 0.94,
                zIndex: opened ? 30 : 10,
              }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-4 sm:inset-x-6 top-4 bottom-4 bg-[#FCFBF8] border border-[#D8CEBC] shadow-xl p-6 sm:p-8 flex flex-col items-center justify-between text-center"
            >
              <div className="w-full flex flex-col items-center">
                <img
                  src="/images/monogram.png"
                  alt="Monograma Benjamin e Kimberly"
                  className="h-20 sm:h-24 w-auto object-contain mix-blend-multiply"
                />
                <div className="w-12 h-px bg-[#C4A47C] my-4" />
                <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#6A635A]">
                  Convidam para a cerimônia de seu casamento
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 w-full border-y border-[#E6DEC9] py-4 my-3">
                <div className="flex flex-col items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-[#9C7E54]" />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#181614]">
                    10.04.2027
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1 border-x border-[#E6DEC9]">
                  <Clock className="w-3.5 h-3.5 text-[#9C7E54]" />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#181614]">
                    16h30
                  </span>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#9C7E54]" />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#181614]">
                    Ao Ar Livre
                  </span>
                </div>
              </div>

              <a
                href="#rsvp"
                className="w-full py-3 bg-[#1C2621] text-[#F6F3EC] text-[10px] uppercase tracking-[0.26em] hover:bg-[#2D3B32] transition-colors"
              >
                Confirmar Minha Presença
              </a>
            </motion.div>

            {/* Envelope Front Pocket (Bottom & Sides) */}
            <div
              className="absolute inset-0 z-20 pointer-events-none"
              style={{
                background:
                  "linear-gradient(155deg, transparent 49.5%, #DDD3BC 50%), linear-gradient(205deg, transparent 49.5%, #E3DAC5 50%)",
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[56%] z-20 pointer-events-none border-t border-[#CFC3AC]/70"
              style={{
                background:
                  "linear-gradient(180deg, #EFE8D8 0%, #E5DCC8 100%)",
                clipPath: "polygon(0 28%, 50% 0, 100% 28%, 100% 100%, 0 100%)",
              }}
            />

            {/* Envelope Top Flap (3D RotateX) */}
            <motion.div
              initial={false}
              animate={{
                rotateX: opened ? 180 : 0,
                zIndex: opened ? 5 : 25,
              }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: "top center",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              }}
              className="absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-[#EDE6D6] to-[#DFD5BE] border-t border-[#CBBFA8] shadow-md"
            />

            {/* Interactive Wax Seal Button */}
            {!opened && (
              <motion.button
                type="button"
                onClick={() => setOpened(true)}
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Abrir convite"
                className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-40 w-20 h-20 rounded-full bg-[#1C2621] border-2 border-[#C4A47C]/70 shadow-[0_10px_25px_rgba(28,38,33,0.45)] flex flex-col items-center justify-center text-[#F6F3EC] cursor-pointer group"
              >
                <span className="font-serif text-lg tracking-[0.14em] leading-none">
                  B&amp;K
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.2em] text-[#C4A47C] mt-1 group-hover:text-white transition-colors">
                  Abrir
                </span>
              </motion.button>
            )}
          </motion.div>

          {opened && (
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="mt-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#6A635A] hover:text-[#1C2621] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Fechar Envelope
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
