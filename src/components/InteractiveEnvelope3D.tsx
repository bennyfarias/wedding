"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Calendar, Clock, MapPin, FlipHorizontal2 } from "lucide-react";
import SmoothReveal from "./SmoothReveal";
import {
  LemonBranchIllustration,
  LemonIcon,
  LemonSliceWatermark,
} from "./SicilianLemonArt";

export default function InteractiveEnvelope3D() {
  const [opened, setOpened] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (opened || e.pointerType === "touch") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 12, ry: x * 16 });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const handleClose = () => {
    setFlipped(false);
    setOpened(false);
  };

  return (
    <section
      id="convite"
      className="relative py-24 md:py-36 px-5 sm:px-6 bg-[#FDFBF2] border-b border-[#E8DFBE] overflow-hidden"
    >
      {/* Sicilian Lemon botanical accents */}
      <div className="pointer-events-none absolute top-10 -right-10 opacity-50 hidden lg:block">
        <LemonBranchIllustration className="w-56 h-auto" flip />
      </div>
      <div className="pointer-events-none absolute bottom-6 -left-10 opacity-35 hidden lg:block">
        <LemonSliceWatermark className="w-36 h-36" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto">
        <SmoothReveal className="text-center max-w-2xl mx-auto mb-14 sm:mb-20">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#9A7B16] mb-3">
            Interação 01 — Papelaria Digital 3D
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1D3224]">
            O Convite Oficial
          </h2>
          <p className="mt-4 text-sm text-[#5E5C4E] leading-relaxed">
            {opened
              ? "Toque em “Virar Cartão” para conferir o roteiro do dia no verso do convite em papel algodão."
              : "Toque no selo de cera para abrir o envelope e revelar os detalhes da celebração."}
          </p>
        </SmoothReveal>

        {/* 3D Envelope Stage — extra top padding when opened so card never overlaps header on mobile */}
        <div
          className={`flex flex-col items-center justify-center perspective-1600 transition-[padding] duration-700 ${
            opened ? "pt-20 sm:pt-28" : "pt-2"
          }`}
        >
          <motion.div
            onPointerMove={handlePointerMove}
            onPointerLeave={handlePointerLeave}
            animate={{
              rotateX: opened ? 0 : tilt.rx,
              rotateY: opened ? 0 : tilt.ry,
            }}
            transition={{ type: "spring", stiffness: 120, damping: 20 }}
            className="relative w-full max-w-[540px] h-[390px] sm:h-[420px] preserve-3d"
          >
            {/* Envelope Back (Warm Sicilian Lemon Linen) */}
            <div className="absolute inset-0 bg-[#EFE4B8] border border-[#D8C785] shadow-[0_30px_70px_-20px_rgba(29,50,36,0.25)]" />

            {/* Inner Cotton Invitation Card with 3D Front/Back Flip */}
            <motion.div
              initial={false}
              animate={{
                y: opened ? -92 : 12,
                scale: opened ? 1.02 : 0.94,
                zIndex: opened ? 30 : 10,
              }}
              transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-3 sm:inset-x-6 top-3 bottom-3 perspective-1200"
            >
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="relative w-full h-full preserve-3d"
              >
                {/* FRONT OF CARD */}
                <div className="absolute inset-0 backface-hidden bg-[#FFFEFA] border border-[#E6D9A5] shadow-xl p-5 sm:p-8 flex flex-col items-center justify-between text-center overflow-hidden">
                  {/* Tiny Sicilian lemon corner emblem inside card */}
                  <div className="pointer-events-none absolute top-2.5 right-2.5 opacity-75">
                    <LemonIcon className="w-6 h-6" />
                  </div>
                  <div className="pointer-events-none absolute top-2.5 left-2.5 opacity-75 scale-x-[-1]">
                    <LemonIcon className="w-6 h-6" />
                  </div>

                  <div className="w-full flex flex-col items-center">
                    <img
                      src="/images/monogram.png"
                      alt="Monograma Benjamin e Kimberly"
                      className="h-16 sm:h-24 w-auto object-contain mix-blend-multiply"
                    />
                    <div className="w-12 h-px bg-[#E8C43A] my-3 sm:my-4" />
                    <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.24em] text-[#5E5C4E]">
                      Convidam para a cerimônia de seu casamento
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full border-y border-[#EFE4B8] py-3.5 sm:py-4 my-2">
                    <div className="flex flex-col items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#B8931E]" />
                      <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#1C2119]">
                        10.04.2027
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 border-x border-[#EFE4B8]">
                      <Clock className="w-3.5 h-3.5 text-[#B8931E]" />
                      <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#1C2119]">
                        16h00
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#B8931E]" />
                      <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#1C2119]">
                        Ao Ar Livre
                      </span>
                    </div>
                  </div>

                  <div className="w-full flex flex-col sm:flex-row gap-2">
                    <a
                      href="#rsvp"
                      className="flex-1 py-3 bg-[#1D3224] text-[#FDFBF2] text-[10px] font-mono uppercase tracking-[0.22em] hover:bg-[#2B4734] transition-colors"
                    >
                      Confirmar Presença
                    </a>
                    {opened && (
                      <button
                        type="button"
                        onClick={() => setFlipped(true)}
                        className="px-4 py-3 border border-[#D8C785] text-[#1D3224] text-[10px] font-mono uppercase tracking-[0.2em] hover:border-[#1D3224] hover:bg-[#FBF3C9]/50 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FlipHorizontal2 className="w-3.5 h-3.5 text-[#9A7B16]" />
                        <span>Virar Cartão</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* BACK OF CARD (ROTEIRO DO DIA) */}
                <div
                  style={{ transform: "rotateY(180deg)" }}
                  className="absolute inset-0 backface-hidden bg-[#1D3224] text-[#FDFBF2] border border-[#F3D34A]/45 shadow-xl p-6 sm:p-8 flex flex-col justify-between text-left"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#2B4734] pb-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#F3D34A]">
                        Verso — Roteiro da Celebração
                      </span>
                      <span className="font-serif italic text-sm text-[#FBF3C9] inline-flex items-center gap-1.5">
                        <LemonIcon className="w-4 h-4" />
                        B &amp; K
                      </span>
                    </div>

                    <div className="mt-6 space-y-4 text-sm">
                      <div className="flex items-baseline justify-between gap-4 border-b border-[#2B4734]/80 pb-3">
                        <span className="font-mono text-[10px] text-[#F3D34A]">
                          16h00
                        </span>
                        <span className="flex-1 text-[#FDFBF2] text-xs sm:text-sm">
                          Chegada e recepção dos convidados
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-b border-[#2B4734]/80 pb-3">
                        <span className="font-mono text-[10px] text-[#F3D34A]">
                          16h30
                        </span>
                        <span className="flex-1 text-[#FDFBF2] text-xs sm:text-sm">
                          Cerimônia ao ar livre &amp; troca de alianças
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-mono text-[10px] text-[#F3D34A]">
                          18h00
                        </span>
                        <span className="flex-1 text-[#FDFBF2] text-xs sm:text-sm">
                          Jantar &amp; pista de dança
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFlipped(false)}
                    className="w-full py-3 border border-[#F3D34A]/60 text-[#FDFBF2] text-[10px] font-mono uppercase tracking-[0.22em] hover:bg-[#F3D34A] hover:text-[#1D3224] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                    <span>Voltar para a Frente</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>

            {/* Envelope Front Pocket (Bottom & Sides — soft sunlit Sicilian paper) */}
            <div
              className="absolute inset-0 z-20 pointer-events-none"
              style={{
                background:
                  "linear-gradient(155deg, transparent 49.5%, #EBDCA4 50%), linear-gradient(205deg, transparent 49.5%, #F2E5B5 50%)",
              }}
            />
            <div
              className="absolute inset-x-0 bottom-0 h-[56%] z-20 pointer-events-none border-t border-[#DFCE8E]/80"
              style={{
                background:
                  "linear-gradient(180deg, #F8F0CC 0%, #EFE2B0 100%)",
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
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={{
                transformOrigin: "top center",
                clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              }}
              className="absolute inset-x-0 top-0 h-[56%] bg-gradient-to-b from-[#FAF3D6] to-[#ECDEAA] border-t border-[#D8C785] shadow-md"
            />

            {/* Interactive Wax Seal Button (Deep Lemon-Leaf & Sicilian Gold) */}
            {!opened && (
              <motion.button
                type="button"
                onClick={() => setOpened(true)}
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.93 }}
                aria-label="Abrir convite"
                className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-40 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#1D3224] border-2 border-[#F3D34A] shadow-[0_12px_28px_rgba(29,50,36,0.45)] flex flex-col items-center justify-center text-[#FDFBF2] cursor-pointer group"
              >
                <span className="font-serif text-lg sm:text-xl tracking-[0.14em] leading-none">
                  B&amp;K
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-[#F3D34A] mt-1 group-hover:text-white transition-colors">
                  Abrir
                </span>
              </motion.button>
            )}
          </motion.div>

          {opened && (
            <button
              type="button"
              onClick={handleClose}
              className="mt-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#5E5C4E] hover:text-[#1D3224] transition-colors cursor-pointer py-2 px-4"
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
