"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw, Award } from "lucide-react";

const QUESTIONS = [
  {
    question: "Em qual data Benjamin & Kimberly celebram seu casamento?",
    options: [
      "10 de Abril de 2027",
      "14 de Maio de 2027",
      "04 de Outubro de 2027",
      "20 de Março de 2027",
    ],
    correct: 0,
  },
  {
    question: "Qual cenário marcou o ensaio pré-wedding do casal?",
    options: [
      "Centro histórico europeu",
      "Lago, campo dourado e a Cabana Nº 1",
      "Praia urbana ao meio-dia",
      "Estúdio minimalista em preto e branco",
    ],
    correct: 1,
  },
  {
    question: "Qual paleta define a identidade visual da celebração?",
    options: [
      "Neon e prata metálico",
      "Vermelho rubi e preto",
      "Linho marfim, areia e verde oliva",
      "Azul royal e dourado vibrante",
    ],
    correct: 2,
  },
  {
    question: "Qual é o estilo de celebração escolhido pelos noivos?",
    options: [
      "Cerimônia ao ar livre no fim de tarde",
      "Baile formal de gala à meia-noite",
      "Brunch corporativo de manhã cedo",
      "Festa temática anos 80",
    ],
    correct: 0,
  },
  {
    question: "O que os convidados podem deixar na Cápsula do Tempo do site?",
    options: [
      "Apenas fotos antigas",
      "Conselhos e previsões para o primeiro ano de casados",
      "Pedidos de bebidas para o bar",
      "Sugestões de destinos de férias",
    ],
    correct: 1,
  },
];

function getRankTitle(score: number): string {
  if (score === 5) return "Padrinho de Honra";
  if (score >= 4) return "Círculo Íntimo";
  if (score >= 3) return "Convidado Atento";
  return "Pronto para a Festa";
}

export default function CoupleQuiz() {
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [saved, setSaved] = useState(false);

  const current = QUESTIONS[step];

  const handleChoose = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === current.correct) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (step + 1 < QUESTIONS.length) {
      setStep((s) => s + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  const handleReset = () => {
    setStep(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
    setSaved(false);
    setGuestName("");
  };

  const handleSaveScore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    const res = await fetch("/api/quiz", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guestName,
        score,
        total: QUESTIONS.length,
        title: getRankTitle(score),
      }),
    });
    if (res.ok) setSaved(true);
  };

  return (
    <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-8 sm:p-10">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#8A7355]">
            Interação 05 — Quiz Editorial
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-light text-[#1C2621] mt-2">
            Quanto Você Conhece o Casal?
          </h3>
        </div>
        {!finished && (
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#8A7355]">
            0{step + 1} / 0{QUESTIONS.length}
          </span>
        )}
      </div>

      {!finished ? (
        <div>
          <p className="font-serif text-2xl text-[#181614] mb-6 leading-snug">
            {current.question}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.options.map((opt, idx) => {
              const isChosen = selected === idx;
              const isCorrect = idx === current.correct;
              let style =
                "bg-[#F6F3EC] border-[#D9CEBC] text-[#181614] hover:border-[#1C2621]";
              if (selected !== null) {
                if (isCorrect) {
                  style = "bg-[#1C2621] border-[#1C2621] text-[#F6F3EC]";
                } else if (isChosen) {
                  style = "bg-[#EFE9DC] border-[#8A5A44] text-[#8A5A44]";
                } else {
                  style = "bg-[#F6F3EC] border-[#E6DEC9] text-[#A39B8F]";
                }
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleChoose(idx)}
                  className={`text-left px-5 py-4 border text-sm transition-colors cursor-pointer ${style}`}
                >
                  <span className="font-mono text-[10px] mr-3 opacity-60">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>

          {selected !== null && (
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1C2621] text-[#F6F3EC] font-mono text-[10px] uppercase tracking-[0.24em] hover:bg-[#2D3B32] transition-colors cursor-pointer"
              >
                <span>
                  {step + 1 < QUESTIONS.length
                    ? "Próxima Pergunta"
                    : "Ver Resultado"}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="py-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-[#1C2621] text-[#C4A47C] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#8A7355]">
                Resultado — {score} de {QUESTIONS.length} acertos
              </p>
              <h4 className="font-serif text-3xl text-[#1C2621]">
                {getRankTitle(score)}
              </h4>
            </div>
          </div>

          {!saved ? (
            <form
              onSubmit={handleSaveScore}
              className="flex flex-col sm:flex-row gap-3 max-w-lg"
            >
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Seu nome para registrar no painel dos noivos"
                className="flex-1 px-4 py-3 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621]"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#1C2621] text-[#F6F3EC] font-mono text-[10px] uppercase tracking-[0.24em] hover:bg-[#2D3B32] cursor-pointer"
              >
                Registrar
              </button>
            </form>
          ) : (
            <p className="text-sm text-[#2D3B32] font-medium">
              Pontuação registrada com sucesso para Benjamin &amp; Kimberly.
            </p>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] hover:text-[#1C2621] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Jogar Novamente
          </button>
        </div>
      )}
    </div>
  );
}
