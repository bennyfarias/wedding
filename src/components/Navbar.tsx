"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "Alianças 3D", href: "#uniao" },
  { label: "Convite 3D", href: "#convite" },
  { label: "Ensaio", href: "#galeria" },
  { label: "Interações", href: "#experiencias" },
  { label: "Paleta", href: "#traje" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${
        scrolled
          ? "bg-[#F6F3EC]/92 backdrop-blur-md border-b border-[#DFD7C8] py-3"
          : "bg-transparent py-5 sm:py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-10 flex items-center justify-between">
        <a
          href="#topo"
          className="flex items-center gap-3 group"
          aria-label="Benjamin e Kimberly - Início"
        >
          <span
            className={`font-serif text-xl tracking-[0.22em] transition-colors ${
              scrolled ? "text-[#181614]" : "text-[#F6F3EC]"
            }`}
          >
            B <span className="italic font-light text-[#B5956B]">&amp;</span> K
          </span>
          <span
            className={`hidden sm:inline-block h-3.5 w-px transition-colors ${
              scrolled ? "bg-[#C8BDA9]" : "bg-[#F6F3EC]/30"
            }`}
          />
          <span
            className={`hidden sm:inline-block font-mono text-[10px] tracking-[0.24em] uppercase transition-colors ${
              scrolled ? "text-[#6A635A]" : "text-[#F6F3EC]/75"
            }`}
          >
            10.04.2027
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-7 lg:gap-8">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-[11px] uppercase tracking-[0.22em] transition-colors ${
                scrolled
                  ? "text-[#3D3833] hover:text-[#9C7E54]"
                  : "text-[#F6F3EC]/85 hover:text-white"
              }`}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#rsvp"
            className={`px-5 py-2.5 text-[10px] uppercase tracking-[0.24em] border transition-all ${
              scrolled
                ? "border-[#1C2621] bg-[#1C2621] text-[#F6F3EC] hover:bg-transparent hover:text-[#1C2621]"
                : "border-[#F6F3EC]/60 text-[#F6F3EC] hover:bg-[#F6F3EC] hover:text-[#1C2621]"
            }`}
          >
            Confirmar Presença
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`md:hidden p-2.5 -mr-2 transition-colors ${
            scrolled ? "text-[#181614]" : "text-[#F6F3EC]"
          }`}
          aria-label={open ? "Fechar menu" : "Abrir menu"}
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="md:hidden overflow-hidden bg-[#F6F3EC]/98 backdrop-blur-lg border-b border-[#DFD7C8]"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-[#181614] hover:text-[#9C7E54]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#rsvp"
                onClick={() => setOpen(false)}
                className="mt-2 py-3.5 text-center bg-[#1C2621] text-[#F6F3EC] text-[10px] font-mono uppercase tracking-[0.24em]"
              >
                Confirmar Presença
              </a>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#6A635A] pt-3 border-t border-[#DFD7C8]"
              >
                Área dos Noivos
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
