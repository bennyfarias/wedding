"use client";

import SmoothReveal from "./SmoothReveal";
import { LemonBranchIllustration, LemonDivider } from "./SicilianLemonArt";

export default function ScriptureSection() {
  return (
    <section
      id="palavra"
      className="relative py-24 md:py-32 px-6 bg-[#FFFEFA] border-b border-[#E8DFBE] overflow-hidden"
    >
      {/* Subtle botanical Sicilian lemon branches framing the verse */}
      <div className="pointer-events-none absolute -top-3 -left-8 sm:left-0 opacity-65">
        <LemonBranchIllustration className="w-36 sm:w-52 h-auto" />
      </div>
      <div className="pointer-events-none absolute -bottom-4 -right-8 sm:right-0 opacity-65">
        <LemonBranchIllustration className="w-36 sm:w-52 h-auto" flip />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto text-center">
        <SmoothReveal>
          <p className="font-mono text-[10px] uppercase tracking-[0.34em] text-[#9A7B16] mb-4">
            Eclesiastes 4:9–12 — NAA
          </p>

          <LemonDivider className="mb-10 mt-2" />

          <blockquote className="font-serif italic text-2xl sm:text-3xl md:text-[34px] font-light text-[#1D3224] leading-[1.52] space-y-4">
            <p>
              &ldquo;Melhor é serem dois do que um, porque têm melhor paga do
              seu trabalho. Porque se caírem, um levanta o companheiro; ai,
              porém, do que estiver só; pois, caindo, não haverá quem o levante.
            </p>
            <p>
              Também se dois dormirem juntos, eles se aquentam; mas um só como
              se aquentará? Se alguém quiser prevalecer contra um, os dois lhe
              resistirão;{" "}
              <span className="not-italic font-normal text-[#9A7B16] decoration-[#F3D34A]/60 underline underline-offset-4">
                o cordão de três dobras não se rebenta com facilidade.
              </span>
              &rdquo;
            </p>
          </blockquote>

          <div className="w-16 h-px bg-[#E8C43A] mx-auto mt-10 mb-5" />

          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#5E5C4E]">
            Nova Almeida Atualizada · Benjamin &amp; Kimberly
          </p>
        </SmoothReveal>
      </div>
    </section>
  );
}
