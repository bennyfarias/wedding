"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { LemonIcon } from "./SicilianLemonArt";

const NAV_LINKS = [
  { label: "Alianças 3D", href: "#uniao" },
  { label: "Convite 3D", href: "#convite" },
  { label: "Ensaio", href: "#galeria" },
  { label: "Interações", href: "#experiencias" },
  { label: "Traje", href: "#traje" },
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
          ? "bg-[#FDFBF2]/94 backdrop-blur-md border-b border-[#E8DFBE] py-3"
          : "bg-transparent py-5 sm:py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 md:px-10 flex items-center justify-between">
        <a
          href="#topo"
          className="flex items-center gap-2.5 group"
          aria-label="Benjamin e Kimberly - Início"
        >
          <LemonIcon className="w-6 h-6 shrink-0 transition-transform duration-500 group-hover:rotate-12" />
          <span
            className={`font-serif text-xl tracking-[0.22em] transition-colors ${
              scrolled ? "text-[#1D3224]" : "text-[#FDFBF2]"
            }`}
          >
            B{" "}
            <span
              className={`italic font-light ${
                scrolled ? "text-[#B8931E]" : "text-[#F3D34A]"
              }`}
            >
              &amp;
            </span>{" "}
            K
          </span>
          <span
            className={`hidden sm:inline-block h-3.5 w-px transition-colors ${
              scrolled ? "bg-[#D8CA98]" : "bg-[#F3D34A]/40"
            }`}
          />
          <span
            className={`hidden sm:inline-block font-mono text-[10px] tracking-[0.24em] uppercase transition-colors ${
              scrolled ? "text-[#5E5C4E]" : "text-[#FDFBF2]/80"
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
                  ? "text-[#2B372B] hover:text-[#9A7B16]"
                  : "text-[#FDFBF2]/90 hover:text-[#F3D34A]"
              }`}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#rsvp"
            className={`px-5 py-2.5 text-[10px] uppercase tracking-[0.24em] font-medium border transition-all ${
              scrolled
                ? "border-[#1D3224] bg-[#1D3224] text-[#FDFBF2] hover:bg-[#F3D34A] hover:border-[#E8C43A] hover:text-[#1D3224]"
                : "border-[#F3D34A]/80 bg-[#F3D34A]/15 text-[#FDFBF2] hover:bg-[#F3D34A] hover:text-[#1D3224]"
            }`}
          >
            Confirmar Presença
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={`md:hidden p-2.5 -mr-2 transition-colors ${
            scrolled ? "text-[#1D3224]" : "text-[#FDFBF2]"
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
            className="md:hidden overflow-hidden bg-[#FDFBF2]/98 backdrop-blur-lg border-b border-[#E8DFBE]"
          >
            <div className="px-6 py-6 flex flex-col gap-4">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="py-1.5 text-xs font-mono uppercase tracking-[0.22em] text-[#1D3224] hover:text-[#9A7B16]"
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#rsvp"
                onClick={() => setOpen(false)}
                className="mt-2 py-3.5 text-center bg-[#1D3224] text-[#FDFBF2] text-[10px] font-mono uppercase tracking-[0.24em]"
              >
                Confirmar Presença
              </a>
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#5E5C4E] pt-3 border-t border-[#E8DFBE]"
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
