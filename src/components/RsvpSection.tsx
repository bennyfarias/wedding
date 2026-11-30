"use client";

import { useState } from "react";
import { Check, Send } from "lucide-react";

export default function RsvpSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [attending, setAttending] = useState(true);
  const [guestsCount, setGuestsCount] = useState(1);
  const [companions, setCompanions] = useState("");
  const [dietary, setDietary] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          attending,
          guestsCount: attending ? guestsCount : 0,
          companions,
          dietary,
          message,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Não foi possível enviar sua confirmação.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Erro de conexão. Tente novamente em instantes.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section
      id="rsvp"
      className="py-28 md:py-36 px-6 bg-[#EFE9DC] border-b border-[#DFD7C8]"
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
            Sua confirmação nos ajuda a preparar cada detalhe da recepção com
            carinho. As respostas são registradas instantaneamente no painel dos
            noivos e enviadas por e-mail.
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
        <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-8 sm:p-10 shadow-sm">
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
                  ? `Recebemos sua confirmação para ${guestsCount} ${
                      guestsCount === 1 ? "pessoa" : "pessoas"
                    }. Mal podemos esperar para celebrar 10.04.2027 com você.`
                  : "Agradecemos por nos avisar. Sentiremos sua falta neste dia especial."}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setName("");
                  setEmail("");
                  setPhone("");
                  setCompanions("");
                  setDietary("");
                  setMessage("");
                }}
                className="mt-8 px-6 py-3 border border-[#1C2621] text-[#1C2621] font-mono text-[10px] uppercase tracking-[0.24em] hover:bg-[#1C2621] hover:text-[#F6F3EC] transition-colors cursor-pointer"
              >
                Registrar Outra Resposta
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

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-2">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Como consta no convite"
                  className="w-full px-4 py-3.5 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-2">
                    E-mail
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu@email.com"
                    className="w-full px-4 py-3.5 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621]"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-2">
                    WhatsApp / Telefone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(00) 90000-0000"
                    className="w-full px-4 py-3.5 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621]"
                  />
                </div>
              </div>

              {attending && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-2">
                        Total de Pessoas (incluindo você)
                      </label>
                      <select
                        value={guestsCount}
                        onChange={(e) => setGuestsCount(Number(e.target.value))}
                        className="w-full px-4 py-3.5 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621]"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "pessoa" : "pessoas"}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-2">
                        Restrição Alimentar
                      </label>
                      <input
                        type="text"
                        value={dietary}
                        onChange={(e) => setDietary(e.target.value)}
                        placeholder="Ex: Vegetariano, sem glúten..."
                        className="w-full px-4 py-3.5 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621]"
                      />
                    </div>
                  </div>

                  {guestsCount > 1 && (
                    <div>
                      <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-2">
                        Nome dos Acompanhantes
                      </label>
                      <input
                        type="text"
                        value={companions}
                        onChange={(e) => setCompanions(e.target.value)}
                        placeholder="Separe os nomes por vírgula"
                        className="w-full px-4 py-3.5 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621]"
                      />
                    </div>
                  )}
                </>
              )}

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-[0.22em] text-[#6A635A] mb-2">
                  Mensagem para Benjamin &amp; Kimberly
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Deixe um recado especial para os noivos..."
                  className="w-full px-4 py-3.5 bg-[#F6F3EC] border border-[#D9CEBC] text-sm text-[#181614] focus:outline-none focus:border-[#1C2621] resize-none"
                />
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
                  {loading ? "Enviando Confirmação..." : "Enviar Confirmação"}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
