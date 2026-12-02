"use client";

import SmoothReveal from "./SmoothReveal";

export default function ScriptureSection() {
  return (
    <section
      id="palavra"
      className="relative py-24 md:py-32 px-6 bg-[#FCFBF8] border-b border-[#DFD7C8] overflow-hidden"
    >
      <div className="max-w-4xl mx-auto text-center">
        <SmoothReveal>
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-[#8A7355] mb-6">
            Eclesiastes 4:9–12 — NAA
          </p>

          <div className="w-12 h-px bg-[#C4A47C] mx-auto mb-10" />

          <blockquote className="font-serif italic text-2xl sm:text-3xl md:text-[34px] font-light text-[#1C2621] leading-[1.52] space-y-4">
            <p>
              &ldquo;Melhor é serem dois do que um, porque têm melhor paga do
              seu trabalho. Porque se caírem, um levanta o companheiro; ai,
              porém, do que estiver só; pois, caindo, não haverá quem o levante.
            </p>
            <p>
              Também se dois dormirem juntos, eles se aquentam; mas um só como
              se aquentará? Se alguém quiser prevalecer contra um, os dois lhe
              resistirão;{" "}
              <span className="not-italic font-normal text-[#8A6D43]">
                o cordão de três dobras não se rebenta com facilidade.
              </span>
              &rdquo;
            </p>
          </blockquote>

          <div className="w-12 h-px bg-[#C4A47C] mx-auto mt-10 mb-5" />

          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#6A635A]">
            Nova Almeida Atualizada · Benjamin &amp; Kimberly
          </p>
        </SmoothReveal>
      </div>
    </section>
  );
}
