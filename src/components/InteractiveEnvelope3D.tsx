"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCcw, Calendar, Clock, MapPin, FlipHorizontal2 } from "lucide-react";
import SmoothReveal from "./SmoothReveal";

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
      className="relative py-24 md:py-36 px-5 sm:px-6 bg-[#F6F3EC] border-b border-[#DFD7C8] overflow-hidden"
    >
      <div className="max-w-5xl mx-auto">
        <SmoothReveal className="text-center max-w-2xl mx-auto mb-14 sm:mb-20">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#8A7355] mb-3">
            Interação 01 — Papelaria Digital 3D
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1C2621]">
            O Convite Oficial
          </h2>
          <p className="mt-4 text-sm text-[#6A635A] leading-relaxed">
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
            {/* Envelope Back */}
            <div className="absolute inset-0 bg-[#E6DEC9] border border-[#CBBFA8] shadow-[0_30px_70px_-20px_rgba(28,38,33,0.28)]" />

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
                <div className="absolute inset-0 backface-hidden bg-[#FCFBF8] border border-[#D8CEBC] shadow-xl p-5 sm:p-8 flex flex-col items-center justify-between text-center">
                  <div className="w-full flex flex-col items-center">
                    <img
                      src="/images/monogram.png"
                      alt="Monograma Benjamin e Kimberly"
                      className="h-16 sm:h-24 w-auto object-contain mix-blend-multiply"
                    />
                    <div className="w-12 h-px bg-[#C4A47C] my-3 sm:my-4" />
                    <p className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.24em] text-[#6A635A]">
                      Convidam para a cerimônia de seu casamento
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:gap-3 w-full border-y border-[#E6DEC9] py-3.5 sm:py-4 my-2">
                    <div className="flex flex-col items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#9C7E54]" />
                      <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#181614]">
                        10.04.2027
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 border-x border-[#E6DEC9]">
                      <Clock className="w-3.5 h-3.5 text-[#9C7E54]" />
                      <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#181614]">
                        16h30
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#9C7E54]" />
                      <span className="font-mono text-[9px] sm:text-[10px] uppercase tracking-wider text-[#181614]">
                        Ao Ar Livre
                      </span>
                    </div>
                  </div>

                  <div className="w-full flex flex-col sm:flex-row gap-2">
                    <a
                      href="#rsvp"
                      className="flex-1 py-3 bg-[#1C2621] text-[#F6F3EC] text-[10px] font-mono uppercase tracking-[0.22em] hover:bg-[#2D3B32] transition-colors"
                    >
                      Confirmar Presença
                    </a>
                    {opened && (
                      <button
                        type="button"
                        onClick={() => setFlipped(true)}
                        className="px-4 py-3 border border-[#D8CEBC] text-[#1C2621] text-[10px] font-mono uppercase tracking-[0.2em] hover:border-[#1C2621] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <FlipHorizontal2 className="w-3.5 h-3.5 text-[#9C7E54]" />
                        <span>Virar Cartão</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* BACK OF CARD (ROTEIRO DO DIA) */}
                <div
                  style={{ transform: "rotateY(180deg)" }}
                  className="absolute inset-0 backface-hidden bg-[#1C2621] text-[#F6F3EC] border border-[#C4A47C]/40 shadow-xl p-6 sm:p-8 flex flex-col justify-between text-left"
                >
                  <div>
                    <div className="flex items-center justify-between border-b border-[#2D3B32] pb-3">
                      <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#C4A47C]">
                        Verso — Roteiro da Celebração
                      </span>
                      <span className="font-serif italic text-sm text-[#D9CEBC]">
                        B &amp; K
                      </span>
                    </div>

                    <div className="mt-5 space-y-3.5 text-sm">
                      <div className="flex items-baseline justify-between gap-4 border-b border-[#2D3B32]/80 pb-2.5">
                        <span className="font-mono text-[10px] text-[#C4A47C]">
                          16h00
                        </span>
                        <span className="flex-1 text-[#F6F3EC] text-xs sm:text-sm">
                          Recepção dos convidados &amp; água aromatizada
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-b border-[#2D3B32]/80 pb-2.5">
                        <span className="font-mono text-[10px] text-[#C4A47C]">
                          16h30
                        </span>
                        <span className="flex-1 text-[#F6F3EC] text-xs sm:text-sm">
                          Cerimônia ao ar livre &amp; troca de alianças
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4 border-b border-[#2D3B32]/80 pb-2.5">
                        <span className="font-mono text-[10px] text-[#C4A47C]">
                          17h45
                        </span>
                        <span className="flex-1 text-[#F6F3EC] text-xs sm:text-sm">
                          Brinde do pôr do sol &amp; música acústica
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between gap-4">
                        <span className="font-mono text-[10px] text-[#C4A47C]">
                          19h00
                        </span>
                        <span className="flex-1 text-[#F6F3EC] text-xs sm:text-sm">
                          Jantar campestre &amp; pista de dança
                        </span>
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFlipped(false)}
                    className="w-full py-3 border border-[#C4A47C]/50 text-[#F6F3EC] text-[10px] font-mono uppercase tracking-[0.22em] hover:bg-[#C4A47C] hover:text-[#141A16] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FlipHorizontal2 className="w-3.5 h-3.5" />
                    <span>Voltar para a Frente</span>
                  </button>
                </div>
              </motion.div>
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
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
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
                whileHover={{ scale: 1.07 }}
                whileTap={{ scale: 0.93 }}
                aria-label="Abrir convite"
                className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 z-40 w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#1C2621] border-2 border-[#C4A47C]/75 shadow-[0_12px_28px_rgba(28,38,33,0.48)] flex flex-col items-center justify-center text-[#F6F3EC] cursor-pointer group"
              >
                <span className="font-serif text-lg sm:text-xl tracking-[0.14em] leading-none">
                  B&amp;K
                </span>
                <span className="font-mono text-[8px] uppercase tracking-[0.22em] text-[#C4A47C] mt-1 group-hover:text-white transition-colors">
                  Abrir
                </span>
              </motion.button>
            )}
          </motion.div>

          {opened && (
            <button
              type="button"
              onClick={handleClose}
              className="mt-8 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.24em] text-[#6A635A] hover:text-[#1C2621] transition-colors cursor-pointer py-2 px-4"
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
