"use client";

import { useState } from "react";
import { ArrowRight, RotateCcw, Award } from "lucide-react";
import { addQuizScoreFirebase } from "@/lib/firestoreService";

const QUESTIONS = [
  {
    question: "Em qual data Benjamin & Kimberly celebram sua aliança?",
    options: [
      "10 de Abril de 2027",
      "14 de Maio de 2027",
      "04 de Outubro de 2027",
      "20 de Março de 2027",
    ],
    correct: 0,
  },
  {
    question: "O que eles mais gostam de comer?",
    options: [
      "Pizza artesanal",
      "Sushi",
      "Hambúrguer",
      "Massas italianas",
    ],
    correct: 1,
  },
  {
    question: "Onde eles começaram a conversar?",
    options: [
      "Na faculdade",
      "Em uma cafeteria",
      "Acampamento Maanaim",
      "Em uma viagem de amigos",
    ],
    correct: 2,
  },
  {
    question: "O que eles mais gostam de fazer juntos?",
    options: [
      "Assistir juntos",
      "Fazer trilhas de madrugada",
      "Jogar jogos de tabuleiro",
      "Cozinhar receitas complexas",
    ],
    correct: 0,
  },
  {
    question: "Quem ficou mais nervoso no pedido de casamento?",
    options: [
      "O Benjamin",
      "A Kimberly",
      "Os pais dos noivos",
      "O câmera",
    ],
    correct: 3,
  },
];

function getRankTitle(score: number): string {
  if (score === 5) return "Testemunha de Honra";
  if (score >= 4) return "Círculo Íntimo";
  if (score >= 3) return "Convidado Atento";
  return "Pronto para Celebrar";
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
    try {
      await addQuizScoreFirebase({
        guestName,
        score,
        total: QUESTIONS.length,
        title: getRankTitle(score),
      });
      setSaved(true);
    } catch {
      // ignore error silently
    }
  };

  return (
    <div className="bg-[#FFFEFA] border border-[#E8DFBE] p-6 sm:p-10">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#9A7B16]">
            Interação 05 — Quiz Editorial
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-light text-[#1D3224] mt-2">
            Quanto Você Conhece o Casal?
          </h3>
        </div>
        {!finished && (
          <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9A7B16]">
            0{step + 1} / 0{QUESTIONS.length}
          </span>
        )}
      </div>

      {!finished ? (
        <div>
          <p className="font-serif text-2xl text-[#1C2119] mb-6 leading-snug">
            {current.question}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {current.options.map((opt, idx) => {
              const isChosen = selected === idx;
              const isCorrect = idx === current.correct;
              let style =
                "bg-[#FDFBF2] border-[#E2D6A7] text-[#1C2119] hover:border-[#1D3224] hover:bg-[#FBF3C9]/45";
              if (selected !== null) {
                if (isCorrect) {
                  style = "bg-[#1D3224] border-[#1D3224] text-[#FDFBF2]";
                } else if (isChosen) {
                  style = "bg-[#F7F1DA] border-[#8A5A44] text-[#8A5A44]";
                } else {
                  style = "bg-[#FDFBF2] border-[#EFE4B8] text-[#9C9A8A]";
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
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1D3224] text-[#FDFBF2] font-mono text-[10px] uppercase tracking-[0.24em] hover:bg-[#2B4734] transition-colors cursor-pointer"
              >
                <span>
                  {step + 1 < QUESTIONS.length
                    ? "Próxima Pergunta"
                    : "Ver Resultado"}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F3D34A]" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="py-4">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 bg-[#1D3224] text-[#F3D34A] flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#9A7B16]">
                Resultado — {score} de {QUESTIONS.length} acertos
              </p>
              <h4 className="font-serif text-3xl text-[#1D3224]">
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
                className="flex-1 px-4 py-3 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#1C2119] focus:outline-none focus:border-[#1D3224]"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-[#1D3224] text-[#FDFBF2] font-mono text-[10px] uppercase tracking-[0.24em] hover:bg-[#2B4734] cursor-pointer"
              >
                Registrar
              </button>
            </form>
          ) : (
            <p className="text-sm text-[#2B4734] font-medium">
              Pontuação registrada com sucesso para Benjamin &amp; Kimberly.
            </p>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#5E5C4E] hover:text-[#1D3224] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Jogar Novamente
          </button>
        </div>
      )}
    </div>
  );
}
