"use client";

import { Sun, Wind, Footprints } from "lucide-react";
import {
  LemonBranchIllustration,
  LemonIcon,
  LemonSliceWatermark,
} from "./SicilianLemonArt";

const CORTEJO_NOTES = [
  {
    role: "Testemunhas",
    colorName: "Azul Bebê",
    hex: "#B7D7EE",
    note: "Estarão vestindo tons de azul bebê.",
  },
  {
    role: "Demoiselles",
    colorName: "Amarelo Manteiga",
    hex: "#F6E39C",
    note: "Estarão vestindo tons de amarelo manteiga.",
  },
  {
    role: "A Noiva",
    colorName: "Branco",
    hex: "#FFFFFF",
    note: "Reservado com carinho para a noiva.",
  },
];

const TIPS = [
  {
    icon: Sun,
    label: "Cerimônia ao ar livre no fim de tarde",
  },
  {
    icon: Wind,
    label: "Tecidos fluidos, linho e alfaiataria leve",
  },
  {
    icon: Footprints,
    label: "Saltos blocados ou calçados confortáveis",
  },
];

export default function DressCodePalette() {
  return (
    <section
      id="traje"
      className="relative py-24 md:py-32 px-6 bg-[#FDFBF2] border-b border-[#E8DFBE] overflow-hidden"
    >
      {/* Decorative Sicilian lemon elements */}
      <div className="pointer-events-none absolute -top-4 -left-10 opacity-60 hidden lg:block">
        <LemonBranchIllustration className="w-52 h-auto" />
      </div>
      <div className="pointer-events-none absolute -bottom-10 -right-10 opacity-30 hidden md:block">
        <LemonSliceWatermark className="w-44 h-44" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-14 items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#9A7B16] mb-3">
            Guia de Estilo — Dress Code
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1D3224]">
            Esporte Fino Campestre
          </h2>
          <p className="mt-4 text-sm text-[#5E5C4E] leading-relaxed">
            Não definimos uma paleta de cores para os convidados — sinta-se à
            vontade para escolher a cor com a qual mais se sentir bem. Como a
            cerimônia acontece ao ar livre no fim de tarde, sugerimos tecidos
            leves, alfaiataria fluida e calçados confortáveis para aproveitar
            cada momento no campo.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-3">
            {TIPS.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex flex-col gap-2.5 p-4 bg-[#FFFEFA] border border-[#E8DFBE]"
              >
                <Icon className="w-4 h-4 text-[#9A7B16]" />
                <span className="text-xs text-[#2B372B] leading-snug">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Informational Cortejo Card (No guest color restriction) */}
        <div className="relative bg-[#FFFEFA] border border-[#E8DFBE] border-t-2 border-t-[#E8C43A] p-7 sm:p-10 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#9A7B16]">
                Apenas para Você Saber
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-light text-[#1D3224] mt-1.5">
                Cores do Cortejo
              </h3>
            </div>
            <LemonIcon className="w-7 h-7 shrink-0" />
          </div>

          <p className="mt-3 text-xs sm:text-sm text-[#5E5C4E] leading-relaxed">
            Sem restrição de cores para os convidados — compartilhamos apenas as
            tonalidades escolhidas para o nosso cortejo:
          </p>

          <div className="mt-6 divide-y divide-[#EFE4B8] border-y border-[#EFE4B8]">
            {CORTEJO_NOTES.map((item) => (
              <div
                key={item.role}
                className="py-4 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className="w-7 h-7 rounded-full shrink-0 border border-[#1D3224]/15 shadow-inner"
                    style={{ backgroundColor: item.hex }}
                    aria-hidden="true"
                  />
                  <div>
                    <p className="font-serif text-xl text-[#1D3224] leading-tight">
                      {item.role}
                    </p>
                    <p className="text-xs text-[#5E5C4E] mt-0.5">{item.note}</p>
                  </div>
                </div>
                <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-1 bg-[#FDFBF2] border border-[#E8DFBE] text-[#1D3224]">
                  {item.colorName}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
