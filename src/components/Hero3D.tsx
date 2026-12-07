"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown } from "lucide-react";
import { LemonBranchIllustration, LemonIcon } from "./SicilianLemonArt";

const WEDDING_DATE = new Date("2027-04-10T16:00:00-03:00").getTime();

function getTimeLeft() {
  const diff = Math.max(0, WEDDING_DATE - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export default function Hero3D() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [mobileFront, setMobileFront] = useState<0 | 1>(0);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // Scroll-linked silky parallax
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 75,
    damping: 26,
  });

  const scrollBgY = useTransform(smoothScroll, [0, 1], ["0%", "18%"]);
  const scrollBgScale = useTransform(smoothScroll, [0, 1], [1.06, 1.16]);
  const scrollContentY = useTransform(smoothScroll, [0, 1], [0, -64]);
  const scrollContentOpacity = useTransform(smoothScroll, [0, 0.75], [1, 0.2]);
  const scrollCardLeftY = useTransform(smoothScroll, [0, 1], [0, -85]);
  const scrollCardRightY = useTransform(smoothScroll, [0, 1], [0, -55]);

  // Pointer 3D parallax (desktop)
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 80, damping: 24 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const bgX = useTransform(smoothX, [-0.5, 0.5], [14, -14]);
  const cardLeftRotateY = useTransform(smoothX, [-0.5, 0.5], [-11, 11]);
  const cardLeftRotateX = useTransform(smoothY, [-0.5, 0.5], [8, -8]);
  const cardRightRotateY = useTransform(smoothX, [-0.5, 0.5], [11, -11]);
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
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[100svh] w-full overflow-hidden bg-[#15241A] text-[#FDFBF2] flex flex-col justify-between perspective-1600"
    >
      {/* Background Editorial Photo with scroll + mouse 3D parallax */}
      <motion.div
        style={{ x: bgX, y: scrollBgY, scale: scrollBgScale }}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <img
          src="/images/ensaio-01.jpg"
          alt="Benjamin e Kimberly correndo de mãos dadas no campo"
          className="w-full h-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#15241A]/75 via-[#18291E]/35 to-[#15241A]" />
        {/* Warm sunlit Sicilian lemon radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(243,211,74,0.14)_0%,transparent_58%)]" />
      </motion.div>

      {/* Film grain overlay */}
      <div className="film-grain pointer-events-none absolute inset-0 z-10" />

      {/* Subtle Sicilian Lemon Botanical Accents framing top corners */}
      <div className="pointer-events-none absolute -top-4 -left-10 z-10 opacity-30 hidden lg:block">
        <LemonBranchIllustration className="w-56 h-auto" />
      </div>
      <div className="pointer-events-none absolute -top-4 -right-10 z-10 opacity-30 hidden lg:block">
        <LemonBranchIllustration className="w-56 h-auto" flip />
      </div>

      {/* Floating 3D Polaroid / Editorial Plates on Desktop */}
      <motion.div
        style={{
          rotateY: cardLeftRotateY,
          rotateX: cardLeftRotateX,
          y: scrollCardLeftY,
        }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.15, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
        className="hidden xl:block absolute left-10 top-1/2 -translate-y-1/2 z-20 w-56 bg-[#FDFBF2] p-2.5 pb-7 shadow-2xl border border-[#F3D34A]/50 preserve-3d"
      >
        <div className="aspect-[3/4] overflow-hidden bg-[#1D3224]">
          <img
            src="/images/ensaio-02.jpg"
            alt="Benjamin e Kimberly à luz de velas na beira do lago"
            className="w-full h-full object-cover object-[50%_45%]"
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-[#2B372B]">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase">
            LAGO — VELAS
          </span>
          <span className="font-serif italic text-xs text-[#9A7B16]">
            Entardecer
          </span>
        </div>
      </motion.div>

      <motion.div
        style={{
          rotateY: cardRightRotateY,
          rotateX: cardRightRotateX,
          y: scrollCardRightY,
        }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.15, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="hidden xl:block absolute right-10 top-[54%] -translate-y-1/2 z-20 w-56 bg-[#FDFBF2] p-2.5 pb-7 shadow-2xl border border-[#F3D34A]/50 preserve-3d"
      >
        <div className="aspect-[3/4] overflow-hidden bg-[#1D3224]">
          <img
            src="/images/ensaio-03.jpg"
            alt="Benjamin e Kimberly exibindo a aliança no lago"
            className="w-full h-full object-cover object-[50%_80%]"
          />
        </div>
        <div className="mt-3 flex items-center justify-between text-[#2B372B]">
          <span className="font-mono text-[9px] tracking-[0.2em] uppercase">
            O SIM
          </span>
          <span className="font-serif italic text-xs text-[#9A7B16]">
            Save the Date
          </span>
        </div>
      </motion.div>

      {/* Top Spacer */}
      <div className="h-20 sm:h-24" />

      {/* Center Editorial Typography */}
      <motion.div
        style={{ y: scrollContentY, opacity: scrollContentOpacity }}
        className="relative z-20 max-w-4xl mx-auto px-6 text-center my-auto py-8 sm:py-12"
      >
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="inline-flex items-center justify-center gap-2.5 px-4 py-1.5 rounded-full bg-[#15241A]/55 border border-[#F3D34A]/35 backdrop-blur-sm mb-6"
        >
          <LemonIcon className="w-4 h-4 shrink-0" />
          <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.28em] text-[#FBF3C9]">
            Save The Date — 10 de Abril de 2027
          </p>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-5xl sm:text-7xl md:text-8xl lg:text-[96px] font-light leading-[0.95] tracking-tight text-[#FDFBF2]"
        >
          Benjamin
          <span className="block sm:inline font-serif italic font-light text-[#F3D34A] mx-4">
            &amp;
          </span>
          Kimberly
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="mt-6 sm:mt-8 max-w-xl mx-auto text-sm sm:text-base font-light text-[#F7F1DA]/90 leading-relaxed"
        >
          Celebrando o começo da nossa vida juntos. Deslize suavemente para
          girar nossas alianças em 3D, abrir o convite e confirmar sua presença.
        </motion.p>

        {/* Mobile / Tablet Interactive 3D Polaroid Duo */}
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
          onClick={() => setMobileFront((v) => (v === 0 ? 1 : 0))}
          className="xl:hidden relative mx-auto mt-8 mb-2 w-56 h-44 cursor-pointer select-none"
          aria-label="Toque para alternar as fotos do ensaio"
        >
          <motion.div
            animate={{
              rotate: mobileFront === 0 ? -7 : 8,
              x: mobileFront === 0 ? -18 : 22,
              y: mobileFront === 0 ? 0 : 8,
              scale: mobileFront === 0 ? 1 : 0.92,
              zIndex: mobileFront === 0 ? 20 : 10,
            }}
            transition={{ type: "spring", stiffness: 170, damping: 20 }}
            className="absolute left-1/2 top-0 -translate-x-1/2 w-32 bg-[#FDFBF2] p-1.5 pb-4 shadow-2xl border border-[#F3D34A]/60"
          >
            <div className="aspect-[3/4] overflow-hidden">
              <img
                src="/images/ensaio-02.jpg"
                alt="Benjamin e Kimberly à luz de velas na beira do lago"
                className="w-full h-full object-cover object-[50%_45%]"
              />
            </div>
          </motion.div>

          <motion.div
            animate={{
              rotate: mobileFront === 1 ? -6 : 9,
              x: mobileFront === 1 ? -14 : 24,
              y: mobileFront === 1 ? 0 : 10,
              scale: mobileFront === 1 ? 1 : 0.92,
              zIndex: mobileFront === 1 ? 20 : 10,
            }}
            transition={{ type: "spring", stiffness: 170, damping: 20 }}
            className="absolute left-1/2 top-0 -translate-x-1/2 w-32 bg-[#FDFBF2] p-1.5 pb-4 shadow-2xl border border-[#F3D34A]/60"
          >
            <div className="aspect-[3/4] overflow-hidden">
              <img
                src="/images/ensaio-03.jpg"
                alt="Benjamin e Kimberly exibindo a aliança no lago"
                className="w-full h-full object-cover object-[50%_80%]"
              />
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-3.5 sm:gap-4"
        >
          <a
            href="#convite"
            className="w-full sm:w-auto px-8 py-4 bg-[#F3D34A] text-[#1D3224] text-[11px] uppercase tracking-[0.24em] font-semibold hover:bg-[#FCE373] transition-colors"
          >
            Abrir Convite 3D
          </a>
          <a
            href="#rsvp"
            className="w-full sm:w-auto px-8 py-4 border border-[#FDFBF2]/55 text-[#FDFBF2] text-[11px] uppercase tracking-[0.24em] hover:bg-[#FDFBF2]/10 hover:border-[#F3D34A] transition-colors"
          >
            Confirmar Presença
          </a>
        </motion.div>
      </motion.div>

      {/* Bottom Countdown Bar */}
      <div className="relative z-20 border-t border-[#F3D34A]/20 bg-[#15241A]/70 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 py-5 sm:py-6 flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="grid grid-cols-4 gap-5 sm:gap-10 text-center md:text-left w-full md:w-auto">
            {[
              { value: timeLeft.days, label: "Dias" },
              { value: timeLeft.hours, label: "Horas" },
              { value: timeLeft.minutes, label: "Minutos" },
              { value: timeLeft.seconds, label: "Segundos" },
            ].map((unit) => (
              <div key={unit.label}>
                <div className="font-serif text-2xl sm:text-3xl font-light text-[#FDFBF2] tabular-nums">
                  {String(unit.value).padStart(2, "0")}
                </div>
                <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-[#F3D34A] mt-1">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>

          <a
            href="#uniao"
            className="hidden md:flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.26em] text-[#FBF3C9] hover:text-[#F3D34A] transition-colors"
          >
            <span>Deslize para Explorar</span>
            <ArrowDown className="w-3.5 h-3.5 animate-bounce text-[#F3D34A]" />
          </a>
        </div>
      </div>
    </section>
  );
}
