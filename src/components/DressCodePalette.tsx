"use client";

import { useState } from "react";

const SWATCHES = [
  {
    name: "Verde Oliva Profundo",
    hex: "#2D3B32",
    note: "Inspirado nas árvores e na madeira da Cabana Nº 1.",
  },
  {
    name: "Linho Natural",
    hex: "#E6DEC9",
    note: "Tecidos leves e respiráveis para o fim de tarde.",
  },
  {
    name: "Areia Dourada",
    hex: "#C4A47C",
    note: "O reflexo do sol baixo sobre o campo e o lago.",
  },
  {
    name: "Terracota Suave",
    hex: "#9E785B",
    note: "Tons terrosos que harmonizam com a natureza.",
  },
  {
    name: "Taupe Quente",
    hex: "#8C7A6B",
    note: "Elegância sóbria e atemporal para alfaiataria e vestidos.",
  },
];

export default function DressCodePalette() {
  const [selected, setSelected] = useState(SWATCHES[0]);

  return (
    <section
      id="traje"
      className="py-24 px-6 bg-[#F6F3EC] border-b border-[#DFD7C8]"
    >
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#8A7355] mb-3">
            Guia de Estilo — Dress Code
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1C2621]">
            Esporte Fino Campestre
          </h2>
          <p className="mt-4 text-sm text-[#6A635A] leading-relaxed">
            Sugerimos tecidos fluidos, linho, alfaiataria leve e tons naturais.
            Como a cerimônia acontece ao ar livre no fim de tarde, saltos
            blocados ou calçados confortáveis são ideais. Pedimos gentilmente
            que reservem o branco puro para a noiva e o verde sálvia claro para
            as testemunhas.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            {SWATCHES.map((swatch) => {
              const active = selected.hex === swatch.hex;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  onClick={() => setSelected(swatch)}
                  aria-label={swatch.name}
                  className={`group flex items-center gap-3 pr-4 pl-2 py-2 border transition-all cursor-pointer ${
                    active
                      ? "border-[#1C2621] bg-[#FCFBF8]"
                      : "border-[#DFD7C8] hover:border-[#9C7E54]"
                  }`}
                >
                  <span
                    className="w-6 h-6 block border border-black/10"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#181614]">
                    {swatch.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-8 sm:p-10 flex flex-col justify-between min-h-[260px]">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#8A7355]">
              Amostra Selecionada
            </span>
            <span className="font-mono text-xs text-[#6A635A]">
              {selected.hex}
            </span>
          </div>

          <div
            className="w-full h-28 my-6 transition-colors duration-500 border border-black/5"
            style={{ backgroundColor: selected.hex }}
          />

          <div>
            <h3 className="font-serif text-2xl text-[#1C2621]">
              {selected.name}
            </h3>
            <p className="text-sm text-[#6A635A] mt-1">{selected.note}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
