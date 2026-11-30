import Link from "next/link";
import { Lock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-[#141A16] text-[#D9CEBC] py-16 px-6">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
        <div className="text-center md:text-left">
          <p className="font-serif text-3xl text-[#F6F3EC] tracking-[0.14em]">
            Benjamin <span className="italic text-[#C4A47C]">&amp;</span>{" "}
            Kimberly
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#8A7355] mt-2">
            10 de Abril de 2027 — Save The Date
          </p>
        </div>

        <div className="flex items-center gap-6">
          <a
            href="#topo"
            className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#A39B8F] hover:text-[#F6F3EC] transition-colors"
          >
            Voltar ao Topo
          </a>
          <span className="h-3 w-px bg-[#2D3B32]" />
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C4A47C] hover:text-[#F6F3EC] transition-colors"
          >
            <Lock className="w-3 h-3" />
            <span>Área dos Noivos</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
