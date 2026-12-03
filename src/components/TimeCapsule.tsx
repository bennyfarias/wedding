"use client";

import { useEffect, useState } from "react";
import { Lock, Send, Check } from "lucide-react";
import {
  subscribeCapsuleFirebase,
  addCapsuleNoteFirebase,
} from "@/lib/firestoreService";
import type { CapsuleNote } from "@/lib/db";

export default function TimeCapsule() {
  const [notes, setNotes] = useState<CapsuleNote[]>([]);
  const [author, setAuthor] = useState("");
  const [relationship, setRelationship] = useState("Amigo(a)");
  const [prediction, setPrediction] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const unsubscribe = subscribeCapsuleFirebase((list) => {
      setNotes(list);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !prediction.trim()) return;
    setSaving(true);
    setError("");
    try {
      await addCapsuleNoteFirebase({
        author,
        relationship,
        prediction,
      });
      setAuthor("");
      setPrediction("");
      setSaved(true);
      setTimeout(() => setSaved(false), 3500);
    } catch {
      setError("Não foi possível salvar no Firebase agora. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#FFFEFA] border border-[#E8DFBE] p-6 sm:p-10">
      <div className="flex items-start justify-between gap-4 mb-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#9A7B16]">
            Interação 03 — Cápsula do Tempo
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-light text-[#1D3224] mt-2">
            Votos para 2028
          </h3>
          <p className="text-sm text-[#5E5C4E] mt-2 max-w-lg leading-relaxed">
            Deixe uma palavra especial para Benjamin &amp; Kimberly abrirem no
            primeiro aniversário de casamento.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#FBF3C9]/60 border border-[#E8DFBE] font-mono text-[10px] uppercase tracking-[0.2em] text-[#5E5C4E]">
          <Lock className="w-3 h-3 text-[#9A7B16]" />
          <span>{notes.length} selados</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#5E5C4E] mb-2">
                Seu Nome
              </label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Ex: Lucas & Mariana"
                className="w-full px-4 py-3 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#1C2119] focus:outline-none focus:border-[#1D3224]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#5E5C4E] mb-2">
                Vínculo
              </label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value)}
                className="w-full px-4 py-3 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#1C2119] focus:outline-none focus:border-[#1D3224]"
              >
                <option>Amigo(a)</option>
                <option>Família</option>
                <option>Testemunha</option>
                <option>Demoiselle</option>
                <option>Igreja</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#5E5C4E] mb-2">
              Sua Mensagem para a Cápsula
            </label>
            <textarea
              required
              rows={3}
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
              placeholder="Escreva uma palavra especial para o primeiro ano de casados..."
              className="w-full px-4 py-3 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#1C2119] focus:outline-none focus:border-[#1D3224] resize-none"
            />
          </div>

          {error && <p className="text-xs text-[#8A3B2E]">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#1D3224] text-[#FDFBF2] text-[10px] font-mono uppercase tracking-[0.24em] hover:bg-[#2B4734] transition-colors disabled:opacity-50 cursor-pointer"
          >
            {saved ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#F3D34A]" />
                Selado na Cápsula
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5 text-[#F3D34A]" />
                {saving ? "Selando..." : "Selar Mensagem"}
              </>
            )}
          </button>
        </form>

        <div
          data-lenis-prevent
          className="space-y-3 max-h-[300px] overflow-y-auto pr-2"
        >
          {notes.map((note) => (
            <div
              key={note.id}
              className="p-5 bg-[#FDFBF2] border-l-2 border-[#E8C43A]"
            >
              <p className="font-serif italic text-lg text-[#1D3224] leading-snug">
                &ldquo;{note.prediction}&rdquo;
              </p>
              <div className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A7B16]">
                <span>{note.author}</span>
                <span>{note.relationship}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
