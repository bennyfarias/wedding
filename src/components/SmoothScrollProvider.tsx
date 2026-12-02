"use client";

import { useEffect, useState } from "react";
import Lenis from "lenis";
import { motion, useScroll, useSpring, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [showFloating, setShowFloating] = useState(false);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 28,
    restDelta: 0.0005,
  });

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.15,
      infinite: false,
    });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onScroll = () => {
      setShowFloating(window.scrollY > 480);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Smoothly intercept same-page anchor links so clicking nav/CTA glides gently
    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute("href");
      if (!hash || hash === "#") return;
      const el = document.querySelector(hash);
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el as HTMLElement, {
        offset: -24,
        duration: 1.45,
        easing: (t) => 1 - Math.pow(1 - t, 4),
      });
    };

    document.addEventListener("click", onClick);

    // Expose a clean scroll-to-top handler on window for floating button
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("click", onClick);
      window.removeEventListener("scroll", onScroll);
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
      lenis.destroy();
    };
  }, []);

  const handleScrollTop = () => {
    const lenis = (window as unknown as { __lenis?: Lenis }).__lenis;
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.5 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Delicate Champagne Gold Reading Progress Line */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-[#9C7E54] via-[#D9BE94] to-[#1C2621] origin-left z-[60] pointer-events-none"
      />

      {children}

      {/* Mobile & Desktop Subtle Floating Quick-Bar */}
      <AnimatePresence>
        {showFloating && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.94 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-5 right-5 z-40 flex items-center gap-2"
          >
            <a
              href="#rsvp"
              className="px-4 py-3 bg-[#1C2621]/92 backdrop-blur-md text-[#F6F3EC] border border-[#C4A47C]/40 shadow-[0_14px_34px_-10px_rgba(20,26,22,0.55)] font-mono text-[10px] uppercase tracking-[0.22em] hover:bg-[#2D3B32] transition-colors"
            >
              Confirmar RSVP
            </a>
            <button
              type="button"
              onClick={handleScrollTop}
              aria-label="Voltar ao topo"
              className="w-11 h-11 flex items-center justify-center bg-[#FCFBF8]/92 backdrop-blur-md text-[#1C2621] border border-[#DFD7C8] shadow-[0_14px_34px_-10px_rgba(20,26,22,0.28)] hover:border-[#9C7E54] transition-colors cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
