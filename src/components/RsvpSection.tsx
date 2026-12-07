"use client";

import { useEffect, useState } from "react";
import { Check, Send, Search, UserCheck, Info } from "lucide-react";
import {
  searchGuestsFirebase,
  submitRsvpFirebase,
} from "@/lib/firestoreService";
import type { InvitedGuest } from "@/lib/guests";
import { LemonBranchIllustration, LemonIcon } from "./SicilianLemonArt";

function normalizeName(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function RsvpSection() {
  const [name, setName] = useState("");
  const [selectedGuest, setSelectedGuest] = useState<InvitedGuest | null>(null);
  const [suggestions, setSuggestions] = useState<InvitedGuest[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const [attending, setAttending] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [statusUpdated, setStatusUpdated] = useState(false);

  useEffect(() => {
    const query = name.trim();
    if (query.length < 2 || selectedGuest?.name === query) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(() => {
      searchGuestsFirebase(query)
        .then((list) => {
          setSuggestions(list);
          setShowDropdown(true);
        })
        .catch(() => {});
    }, 180);

    return () => clearTimeout(timer);
  }, [name, selectedGuest]);

  const handleSelectGuest = (guest: InvitedGuest) => {
    setSelectedGuest(guest);
    setName(guest.name);
    setSuggestions([]);
    setShowDropdown(false);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Por favor, digite seu nome e selecione seu convite na lista.");
      return;
    }

    // Resolve guest strictly from the official list to avoid duplicates or wrong categories
    let targetGuest = selectedGuest;
    if (!targetGuest) {
      const exactMatches = suggestions.filter(
        (g) => normalizeName(g.name) === normalizeName(name)
      );
      if (exactMatches.length === 1) {
        targetGuest = exactMatches[0];
        setSelectedGuest(targetGuest);
      } else if (exactMatches.length > 1) {
        setShowDropdown(true);
        setError(
          "Há mais de um convidado com esse nome. Clique no seu nome com a categoria correta na lista."
        );
        return;
      } else {
        setShowDropdown(true);
        setError(
          "Selecione seu nome na lista oficial de convidados que aparece ao digitar."
        );
        return;
      }
    }

    setError("");
    setLoading(true);

    try {
      const result = await submitRsvpFirebase({
        guestId: targetGuest.id,
        guestGroup: targetGuest.group,
        name: targetGuest.name,
        email: "",
        phone: "",
        attending,
        guestsCount: attending ? 1 : 0,
        companions: "",
        dietary: "",
        message: "",
      });
      setName(result.name);
      setAlreadyRegistered(result.alreadyRegistered);
      setStatusUpdated(result.statusUpdated);
      setSubmitted(true);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "AMBIGUOUS_GUEST") {
        setError(
          "Há mais de um convidado com esse nome. Selecione o seu nome com a categoria correta na lista."
        );
      } else if (msg === "GUEST_NOT_FOUND") {
        setError(
          "Nome não encontrado na lista oficial. Digite seu primeiro nome e selecione seu convite na lista."
        );
      } else {
        setError(
          "Não foi possível registrar no Firebase. Verifique as regras do Firestore e tente novamente."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  const desiredStatus = attending ? "confirmado" : "recusado";
  const sameAsCurrent =
    selectedGuest !== null && selectedGuest.status === desiredStatus;

  return (
    <section
      id="rsvp"
      className="relative py-24 md:py-36 px-5 sm:px-6 bg-[#F7F1DA] border-b border-[#E8DFBE] overflow-hidden"
    >
      {/* Decorative Sicilian Lemon branch */}
      <div className="pointer-events-none absolute -top-4 -right-8 opacity-55 hidden lg:block">
        <LemonBranchIllustration className="w-56 h-auto" flip />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-12 items-start">
        {/* Left Editorial Column */}
        <div className="lg:sticky lg:top-28">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#9A7B16] mb-3">
            Répondez S&apos;il Vous Plaît
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1D3224]">
            Confirme Sua Presença
          </h2>
          <p className="mt-4 text-sm text-[#5E5C4E] leading-relaxed">
            Digite seu nome para localizar e selecionar seu convite na lista
            oficial de Benjamin &amp; Kimberly e confirmar sua presença em
            segundos.
          </p>

          <div className="mt-8 bg-[#FFFEFA] p-3 border border-[#E8DFBE] shadow-sm">
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src="/images/ensaio-04.jpg"
                alt="Benjamin e Kimberly de mãos dadas no lago ao pôr do sol"
                className="w-full h-full object-cover object-[50%_26%]"
              />
            </div>
            <div className="pt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A7B16]">
              <span>Prazo sugerido</span>
              <span>Até 24.02.2027</span>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="bg-[#FFFEFA] border border-[#E8DFBE] border-t-2 border-t-[#E8C43A] p-6 sm:p-10 shadow-sm">
          {submitted ? (
            <div className="py-12 text-center">
              <div className="w-14 h-14 mx-auto bg-[#1D3224] text-[#F3D34A] flex items-center justify-center mb-6">
                <Check className="w-6 h-6" />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#9A7B16]">
                {alreadyRegistered
                  ? "Resposta Já Registrada"
                  : statusUpdated
                  ? "Confirmação Atualizada"
                  : "Confirmação Registrada"}
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#1D3224] mt-3">
                Obrigado, {name}
              </h3>
              <p className="mt-4 text-sm text-[#5E5C4E] max-w-md mx-auto leading-relaxed">
                {alreadyRegistered
                  ? attending
                    ? "Sua presença já estava confirmada na nossa lista oficial — não foi criado nenhum registro duplicado."
                    : "Sua ausência já estava registrada na nossa lista oficial."
                  : attending
                  ? "Sua presença foi confirmada com sucesso. Mal podemos esperar para celebrar 10.04.2027 com você."
                  : "Agradecemos por nos avisar. Sentiremos sua falta neste dia especial."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setAlreadyRegistered(false);
                  setStatusUpdated(false);
                  setName("");
                  setSelectedGuest(null);
                }}
                className="mt-8 px-6 py-3 border border-[#1D3224] text-[#1D3224] font-mono text-[10px] uppercase tracking-[0.24em] hover:bg-[#1D3224] hover:text-[#FDFBF2] transition-colors cursor-pointer"
              >
                Confirmar Outro Convidado
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-[#EFE4B8]">
                <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#9A7B16]">
                  Lista Oficial de Convidados
                </span>
                <LemonIcon className="w-5 h-5" />
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#5E5C4E] mb-3">
                  Você poderá comparecer?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAttending(true)}
                    className={`py-3.5 px-4 border text-xs font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                      attending
                        ? "bg-[#1D3224] text-[#F3D34A] border-[#1D3224]"
                        : "bg-[#FDFBF2] text-[#5E5C4E] border-[#E2D6A7] hover:border-[#1D3224]"
                    }`}
                  >
                    Sim, estarei lá
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttending(false)}
                    className={`py-3.5 px-4 border text-xs font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                      !attending
                        ? "bg-[#1D3224] text-[#F3D34A] border-[#1D3224]"
                        : "bg-[#FDFBF2] text-[#5E5C4E] border-[#E2D6A7] hover:border-[#1D3224]"
                    }`}
                  >
                    Não poderei ir
                  </button>
                </div>
              </div>

              {/* Guest Autocomplete Lookup */}
              <div className="relative">
                <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#5E5C4E] mb-2">
                  Seu Nome na Lista *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={name}
                    onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
                    onChange={(e) => {
                      setName(e.target.value);
                      setSelectedGuest(null);
                      setError("");
                    }}
                    placeholder="Digite seu nome e selecione seu convite..."
                    autoComplete="off"
                    className="w-full pl-10 pr-4 py-3.5 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#1C2119] focus:outline-none focus:border-[#1D3224]"
                  />
                  <Search className="w-4 h-4 text-[#9A7B16] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {selectedGuest && (
                  <div className="mt-2.5 space-y-2">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#FBF3C9]/70 border border-[#E2D6A7] text-[11px] text-[#1D3224]">
                      <UserCheck className="w-3.5 h-3.5 text-[#2B4734]" />
                      <span>
                        Convite selecionado:{" "}
                        <strong>{selectedGuest.name}</strong> ·{" "}
                        {selectedGuest.group}
                      </span>
                    </div>

                    {selectedGuest.status !== "pendente" && (
                      <div className="flex items-start gap-2 px-3 py-2 bg-[#FDFBF2] border border-[#E8DFBE] text-[11px] text-[#5E5C4E]">
                        <Info className="w-3.5 h-3.5 text-[#9A7B16] shrink-0 mt-0.5" />
                        <span>
                          Este convite já está registrado como{" "}
                          <strong className="text-[#1D3224]">
                            {selectedGuest.status === "confirmado"
                              ? "Confirmado"
                              : "Não vai"}
                          </strong>
                          .{" "}
                          {sameAsCurrent
                            ? "Não é necessário confirmar novamente."
                            : "Ao enviar, apenas atualizaremos sua resposta sem duplicar."}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {showDropdown && suggestions.length > 0 && (
                  <div
                    data-lenis-prevent
                    className="absolute left-0 right-0 mt-1 z-30 bg-[#FFFEFA] border border-[#D8C785] shadow-xl max-h-56 overflow-y-auto"
                  >
                    {suggestions.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSelectGuest(g)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 border-b border-[#F7F1DA] last:border-b-0 hover:bg-[#FBF3C9]/50 transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#1D3224]">
                            {g.name}
                          </p>
                          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#9A7B16]">
                            {g.group}
                          </p>
                        </div>
                        {g.status !== "pendente" && (
                          <span className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 bg-[#F7F1DA] text-[#5E5C4E]">
                            {g.status === "confirmado"
                              ? "Já confirmado"
                              : "Recusado"}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {error && (
                <p className="text-xs text-[#8A3B2E] font-medium">{error}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-[#1D3224] text-[#FDFBF2] font-mono text-[11px] uppercase tracking-[0.26em] hover:bg-[#2B4734] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#F3D34A]" />
                <span>
                  {loading
                    ? "Confirmando..."
                    : sameAsCurrent
                    ? "Resposta Já Registrada"
                    : selectedGuest && selectedGuest.status !== "pendente"
                    ? "Atualizar Resposta"
                    : "Enviar Confirmação"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
