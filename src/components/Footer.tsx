import Link from "next/link";
import { Lock } from "lucide-react";
import { LemonIcon } from "./SicilianLemonArt";

export default function Footer() {
  return (
    <footer className="bg-[#15241A] text-[#F7F1DA] py-16 px-6 border-t border-[#2B4734]">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="text-center md:text-left">
          <p className="font-serif text-3xl text-[#FDFBF2] tracking-[0.14em] inline-flex items-center gap-3">
            <LemonIcon className="w-7 h-7 shrink-0" />
            <span>
              Benjamin <span className="italic text-[#F3D34A]">&amp;</span>{" "}
              Kimberly
            </span>
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#F3D34A]/80 mt-2">
            10 de Abril de 2027 — Save The Date
          </p>
        </div>

        <div className="flex items-center gap-6">
          <a
            href="#topo"
            className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#B9C2B3] hover:text-[#FDFBF2] transition-colors"
          >
            Voltar ao Topo
          </a>
          <span className="h-3 w-px bg-[#2B4734]" />
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#F3D34A] hover:text-[#FDFBF2] transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>Área dos Noivos</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
