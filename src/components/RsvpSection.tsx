"use client";

import { useEffect, useState } from "react";
import { Check, Send, Search, UserCheck } from "lucide-react";
import {
  searchGuestsFirebase,
  submitRsvpFirebase,
} from "@/lib/firestoreService";
import type { InvitedGuest } from "@/lib/guests";

export default function RsvpSection() {
  const [name, setName] = useState("");
  const [selectedGuest, setSelectedGuest] = useState<InvitedGuest | null>(null);
  const [suggestions, setSuggestions] = useState<InvitedGuest[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const [attending, setAttending] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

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
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      setError("Por favor, informe seu nome completo.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      await submitRsvpFirebase({
        guestId: selectedGuest?.id,
        guestGroup: selectedGuest?.group,
        name,
        email: "",
        phone: "",
        attending,
        guestsCount: attending ? 1 : 0,
        companions: "",
        dietary: "",
        message: "",
      });
      setSubmitted(true);
    } catch {
      setError(
        "Não foi possível registrar no Firebase. Verifique as regras do Firestore e tente novamente."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="rsvp"
      className="py-24 md:py-36 px-5 sm:px-6 bg-[#EFE9DC] border-b border-[#DFD7C8]"
    >
      <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-12 items-start">
        {/* Left Editorial Column */}
        <div className="lg:sticky lg:top-28">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#8A7355] mb-3">
            Répondez S&apos;il Vous Plaît
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#1C2621]">
            Confirme Sua Presença
          </h2>
          <p className="mt-4 text-sm text-[#6A635A] leading-relaxed">
            Digite seu nome para localizar seu convite na lista oficial de
            Benjamin &amp; Kimberly e confirmar sua presença em segundos.
          </p>

          <div className="mt-8 bg-[#FCFBF8] p-3 border border-[#DFD7C8]">
            <div className="aspect-[4/3] overflow-hidden">
              <img
                src="/images/prewedding-07.jpg"
                alt="Benjamin e Kimberly sentados na varanda da cabana"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="pt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A7355]">
              <span>Prazo sugerido</span>
              <span>Até 01.03.2027</span>
            </div>
          </div>
        </div>

        {/* Right Form Card */}
        <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6 sm:p-10 shadow-sm">
          {submitted ? (
            <div className="py-12 text-center">
              <div className="w-14 h-14 mx-auto bg-[#1C2621] text-[#F6F3EC] flex items-center justify-center mb-6">
                <Check className="w-6 h-6" />
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#8A7355]">
                Confirmação Registrada
              </p>
              <h3 className="font-serif text-3xl sm:text-4xl text-[#1C2621] mt-3">
                Obrigado, {name}
              </h3>
              <p className="mt-4 text-sm text-[#6A635A] max-w-md mx-auto leading-relaxed">
                {attending
                  ? "Sua presença foi confirmada com sucesso. Mal podemos esperar para celebrar 10.04.2027 com você."
                  : "Agradecemos por nos avisar. Sentiremos sua falta neste dia especial."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName("");
                  setSelectedGuest(null);
                }}
                className="mt-8 px-6 py-3 border border-[#1C2621] text-[#1C2621] font-mono text-[10px] uppercase tracking-[0.24em] hover:bg-[#1C2621] hover:text-[#F6F3EC] transition-colors cursor-pointer"
              >
                Confirmar Outro Convidado
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-3">
                  Você poderá comparecer?
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setAttending(true)}
                    className={`py-3.5 px-4 border text-xs font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                      attending
                        ? "bg-[#1C2621] text-[#F6F3EC] border-[#1C2621]"
                        : "bg-[#F6F3EC] text-[#6A635A] border-[#D9CEBC]"
                    }`}
                  >
                    Sim, estarei lá
                  </button>
                  <button
                    type="button"
                    onClick={() => setAttending(false)}
                    className={`py-3.5 px-4 border text-xs font-mono uppercase tracking-[0.18em] transition-colors cursor-pointer ${
                      !attending
                        ? "bg-[#1C2621] text-[#F6F3EC] border-[#1C2621]"
                        : "bg-[#F6F3EC] text-[#6A635A] border-[#D9CEBC]"
                    }`}
                  >
                    Não poderei ir
                  </button>
                </div>
              </div>

              {/* Guest Autocomplete Lookup */}
              <div className="relative">
                <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-2">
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
                    }}
                    placeholder="Digite seu nome para buscar seu convite..."
                    autoComplete="off"
                    className="w-full pl-10 pr-4 py-3.5 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621]"
                  />
                  <Search className="w-4 h-4 text-[#8A7355] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                {selectedGuest && (
                  <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 bg-[#EFE9DC] border border-[#D9CEBC] text-[11px] text-[#1C2621]">
                    <UserCheck className="w-3.5 h-3.5 text-[#2D3B32]" />
                    <span>
                      Convite localizado:{" "}
                      <strong>{selectedGuest.name}</strong> ·{" "}
                      {selectedGuest.group}
                    </span>
                  </div>
                )}

                {showDropdown && suggestions.length > 0 && (
                  <div
                    data-lenis-prevent
                    className="absolute left-0 right-0 mt-1 z-30 bg-[#FCFBF8] border border-[#CBBFA8] shadow-xl max-h-56 overflow-y-auto"
                  >
                    {suggestions.map((g) => (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => handleSelectGuest(g)}
                        className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 border-b border-[#EFE9DC] last:border-b-0 hover:bg-[#F6F3EC] transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-sm font-medium text-[#1C2621]">
                            {g.name}
                          </p>
                          <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#8A7355]">
                            {g.group}
                          </p>
                        </div>
                        {g.status !== "pendente" && (
                          <span className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 bg-[#EFE9DC] text-[#6A635A]">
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
                className="w-full py-4 bg-[#1C2621] text-[#F6F3EC] font-mono text-[11px] uppercase tracking-[0.26em] hover:bg-[#2D3B32] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-50 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {loading ? "Confirmando..." : "Enviar Confirmação"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
