"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";

const WEDDING_DATE = new Date("2027-04-10T16:30:00-03:00").getTime();

function getTimeLeft() {
  const diff = Math.max(0, WEDDING_DATE - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export default function Hero3D() {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 90, damping: 24 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const bgX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const bgY = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const cardLeftRotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);
  const cardLeftRotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const cardRightRotateY = useTransform(smoothX, [-0.5, 0.5], [10, -10]);
  const cardRightRotateX = useTransform(smoothY, [-0.5, 0.5], [-8, 8]);

  useEffect(() => {
    setTimeLeft(getTimeLeft());
    const interval = setInterval(() => setTimeLeft(getTimeLeft()), 1000);
    return () => clearInterval(interval);
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  return (
    <section
      id="topo"
      onMouseMove={handleMouseMove}
      className="relative min-h-screen w-full overflow-hidden bg-[#141A16] text-[#F6F3EC] flex flex-col justify-between perspective-1600"
    >
      {/* Background Editorial Photo with subtle 3D parallax */}
      <motion.div
        style={{ x: bgX, y: bgY, scale: 1.07 }}
        className="absolute inset-0 z-0"
      >
        <img
          src="/images/prewedding-01.jpg"
          alt="Benjamin e Kimberly ao entardecer"
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#141A16]/75 via-[#141A16]/35 to-[#141A16]/90" />
      </motion.div>

      {/* Film grain overlay */}
      <div className="film-grain pointer-events-none absolute inset-0 z-10" />

      {/* Floating 3D Polaroid / Editorial Plates on Desktop */}
      <motion.div
        style={{
          rotateY: cardLeftRotateY,
          rotateX: cardLeftRotateX,
        }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.25 }}
        className="hidden xl:block absolute left-10 top-1/2 -translate-y-1/2 z-20 w-56 bg-[#F6F3EC] p-2.5 pb-7 shadow-2xl border border-[#DFD7C8]/60 preserve-3d"
      >
        <div className="aspect-[3/4] overflow-hidden bg-[#1C2621]">
          <img
            src="/images/prewedding-04.jpg"
            alt="Benjamin e Kimberly no lago"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-[#3D3833]">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase">
            LAGO — 04
          </span>
          <span className="font-serif italic text-xs">Outono</span>
        </div>
      </motion.div>

      <motion.div
        style={{
          rotateY: cardRightRotateY,
          rotateX: cardRightRotateX,
        }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.1, delay: 0.4 }}
        className="hidden xl:block absolute right-10 top-[54%] -translate-y-1/2 z-20 w-56 bg-[#F6F3EC] p-2.5 pb-7 shadow-2xl border border-[#DFD7C8]/60 preserve-3d"
      >
        <div className="aspect-[3/4] overflow-hidden bg-[#1C2621]">
          <img
            src="/images/prewedding-11.jpg"
            alt="Benjamin e Kimberly na cabana"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-[#3D3833]">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase">
            CABANA 01
          </span>
          <span className="font-serif italic text-xs">Save the Date</span>
        </div>
      </motion.div>

      {/* Top Spacer */}
      <div className="h-24" />

      {/* Center Editorial Typography */}
      <div className="relative z-20 max-w-4xl mx-auto px-6 text-center my-auto py-12">
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="font-mono text-[11px] uppercase tracking-[0.34em] text-[#D9CEBC] mb-6"
        >
          Save The Date — 10 de Abril de 2027
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.1 }}
          className="font-serif text-6xl sm:text-7xl md:text-8xl lg:text-[96px] font-light leading-[0.95] tracking-tight text-[#F6F3EC]"
        >
          Benjamin
          <span className="block sm:inline font-serif italic font-light text-[#C4A47C] mx-4">
            &amp;
          </span>
          Kimberly
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25 }}
          className="mt-8 max-w-xl mx-auto text-sm sm:text-base font-light text-[#EFE9DC]/85 leading-relaxed"
        >
          Celebrando o começo da nossa vida juntos. Explore nosso ensaio
          pré-wedding, abra o convite interativo e confirme sua presença para
          este dia inesquecível.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <a
            href="#convite"
            className="w-full sm:w-auto px-8 py-4 bg-[#F6F3EC] text-[#1C2621] text-[11px] uppercase tracking-[0.24em] font-medium hover:bg-[#D9CEBC] transition-colors"
          >
            Abrir Convite 3D
          </a>
          <a
            href="#rsvp"
            className="w-full sm:w-auto px-8 py-4 border border-[#F6F3EC]/50 text-[#F6F3EC] text-[11px] uppercase tracking-[0.24em] hover:bg-[#F6F3EC]/10 transition-colors"
          >
            Confirmar Presença
          </a>
        </motion.div>
      </div>

      {/* Bottom Countdown Bar */}
      <div className="relative z-20 border-t border-[#F6F3EC]/15 bg-[#141A16]/55 backdrop-blur-sm">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="grid grid-cols-4 gap-6 sm:gap-10 text-center md:text-left">
            {[
              { value: timeLeft.days, label: "Dias" },
              { value: timeLeft.hours, label: "Horas" },
              { value: timeLeft.minutes, label: "Minutos" },
              { value: timeLeft.seconds, label: "Segundos" },
            ].map((unit) => (
              <div key={unit.label}>
                <div className="font-serif text-2xl sm:text-3xl font-light text-[#F6F3EC] tabular-nums">
                  {String(unit.value).padStart(2, "0")}
                </div>
                <div className="font-mono text-[9px] uppercase tracking-[0.24em] text-[#C4A47C] mt-1">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>

          <a
            href="#convite"
            className="hidden md:flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.26em] text-[#D9CEBC] hover:text-white transition-colors"
          >
            <span>Explorar Experiência</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
          </a>
        </div>
      </div>
    </section>
  );
}
