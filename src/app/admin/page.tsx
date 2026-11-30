"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Lock,
  Users,
  CheckCircle2,
  XCircle,
  Download,
  Trash2,
  ArrowLeft,
  RefreshCw,
  Music,
  MessageSquare,
  Award,
} from "lucide-react";

interface RsvpEntry {
  id: string;
  name: string;
  email: string;
  phone: string;
  attending: boolean;
  guestsCount: number;
  companions: string;
  dietary: string;
  message: string;
  createdAt: string;
}

interface AdminData {
  stats: {
    totalResponses: number;
    confirmedResponses: number;
    declinedResponses: number;
    totalConfirmedPeople: number;
    totalSongs: number;
    totalCapsuleNotes: number;
    totalQuizPlays: number;
  };
  rsvps: RsvpEntry[];
  playlist: {
    id: string;
    title: string;
    artist: string;
    suggestedBy: string;
    votes: number;
  }[];
  capsule: {
    id: string;
    author: string;
    relationship: string;
    prediction: string;
    createdAt: string;
  }[];
  quizScores: {
    id: string;
    guestName: string;
    score: number;
    total: number;
    title: string;
  }[];
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authedPassword, setAuthedPassword] = useState("");
  const [data, setData] = useState<AdminData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState<"rsvp" | "capsule" | "playlist" | "quiz">(
    "rsvp"
  );
  const [filterStatus, setFilterStatus] = useState<"all" | "yes" | "no">("all");
  const [search, setSearch] = useState("");

  const fetchDashboard = async (pwd: string) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin", {
        headers: { "x-admin-password": pwd },
      });
      if (!res.ok) {
        setError("Senha incorreta. Tente novamente.");
        setData(null);
      } else {
        const json = (await res.json()) as AdminData;
        setData(json);
        setAuthedPassword(pwd);
      }
    } catch {
      setError("Erro ao conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetchDashboard(password);
  };

  const handleDelete = async (id: string, type: "rsvp" | "capsule" | "song") => {
    if (!confirm("Deseja remover este registro?")) return;
    await fetch(`/api/admin?id=${encodeURIComponent(id)}&type=${type}`, {
      method: "DELETE",
      headers: { "x-admin-password": authedPassword },
    });
    fetchDashboard(authedPassword);
  };

  const exportCsv = () => {
    if (!data) return;
    const headers = [
      "Nome",
      "Status",
      "Pessoas",
      "Acompanhantes",
      "Restrição Alimentar",
      "E-mail",
      "Telefone",
      "Mensagem",
      "Data",
    ];
    const rows = data.rsvps.map((r) => [
      r.name,
      r.attending ? "Confirmado" : "Não vai",
      String(r.guestsCount),
      r.companions,
      r.dietary,
      r.email,
      r.phone,
      r.message.replace(/\n/g, " "),
      new Date(r.createdAt).toLocaleString("pt-BR"),
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rsvp-benjamin-kimberly.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!data) {
    return (
      <main className="min-h-screen bg-[#141A16] text-[#F6F3EC] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#1C2621] border border-[#2D3B32] p-8 sm:p-10">
          <div className="flex items-center justify-between mb-8">
            <span className="font-serif text-2xl tracking-[0.16em]">
              B <span className="italic text-[#C4A47C]">&amp;</span> K
            </span>
            <Lock className="w-4 h-4 text-[#C4A47C]" />
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#C4A47C]">
            Área Restrita
          </p>
          <h1 className="font-serif text-3xl font-light mt-2">
            Painel dos Noivos
          </h1>
          <p className="text-xs text-[#A39B8F] mt-2 leading-relaxed">
            Acompanhe confirmações de presença, total de convidados, recados e
            interações do site. (Senha padrão: <code className="text-[#F6F3EC]">BK2027</code>)
          </p>

          <form onSubmit={handleLogin} className="mt-8 space-y-4">
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite a senha de acesso"
              className="w-full px-4 py-3.5 bg-[#141A16] border border-[#2D3B32] text-sm text-[#F6F3EC] focus:outline-none focus:border-[#C4A47C]"
            />
            {error && <p className="text-xs text-[#E5988B]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 bg-[#C4A47C] text-[#141A16] font-mono text-[10px] uppercase tracking-[0.24em] font-medium hover:bg-[#D9CEBC] transition-colors cursor-pointer"
            >
              {loading ? "Verificando..." : "Entrar no Painel"}
            </button>
          </form>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A39B8F] hover:text-[#F6F3EC]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar ao Site
          </Link>
        </div>
      </main>
    );
  }

  const filteredRsvps = data.rsvps.filter((r) => {
    if (filterStatus === "yes" && !r.attending) return false;
    if (filterStatus === "no" && r.attending) return false;
    if (
      search.trim() &&
      !`${r.name} ${r.companions} ${r.email} ${r.message}`
        .toLowerCase()
        .includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <main className="min-h-screen bg-[#F6F3EC] text-[#181614] pb-20">
      <header className="bg-[#1C2621] text-[#F6F3EC] border-b border-[#2D3B32] px-6 py-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C4A47C]">
              Painel Administrativo — 10.04.2027
            </p>
            <h1 className="font-serif text-3xl font-light mt-1">
              Benjamin &amp; Kimberly
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fetchDashboard(authedPassword)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#2D3B32] font-mono text-[10px] uppercase tracking-[0.2em] hover:border-[#C4A47C] cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Atualizar
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#C4A47C] text-[#141A16] font-mono text-[10px] uppercase tracking-[0.2em] font-medium hover:bg-[#D9CEBC] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Exportar CSV
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#2D3B32] font-mono text-[10px] uppercase tracking-[0.2em] hover:border-[#C4A47C]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Site
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 mt-10">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6">
            <div className="flex items-center justify-between text-[#8A7355]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Total Confirmados
              </span>
              <Users className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1C2621] mt-3">
              {data.stats.totalConfirmedPeople}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">
              pessoas somando acompanhantes
            </p>
          </div>

          <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6">
            <div className="flex items-center justify-between text-[#2D3B32]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Respostas Sim
              </span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1C2621] mt-3">
              {data.stats.confirmedResponses}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">convites confirmados</p>
          </div>

          <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6">
            <div className="flex items-center justify-between text-[#8A5A44]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Não Poderão Ir
              </span>
              <XCircle className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1C2621] mt-3">
              {data.stats.declinedResponses}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">ausências avisadas</p>
          </div>

          <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6">
            <div className="flex items-center justify-between text-[#8A7355]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Interações
              </span>
              <MessageSquare className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1C2621] mt-3">
              {data.stats.totalCapsuleNotes + data.stats.totalSongs}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">
              {data.stats.totalCapsuleNotes} votos · {data.stats.totalSongs}{" "}
              músicas
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#DFD7C8] mb-8">
          {[
            { id: "rsvp", label: `Lista de Presença (${data.rsvps.length})` },
            {
              id: "capsule",
              label: `Cápsula do Tempo (${data.capsule.length})`,
            },
            {
              id: "playlist",
              label: `Playlist da Pista (${data.playlist.length})`,
            },
            { id: "quiz", label: `Quiz do Casal (${data.quizScores.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-5 py-3 font-mono text-[10px] uppercase tracking-[0.22em] border-b-2 transition-colors cursor-pointer ${
                tab === t.id
                  ? "border-[#1C2621] text-[#1C2621] font-medium"
                  : "border-transparent text-[#6A635A] hover:text-[#1C2621]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* RSVP Tab */}
        {tab === "rsvp" && (
          <div>
            <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar convidado, acompanhante ou recado..."
                className="w-full sm:max-w-sm px-4 py-2.5 bg-[#FCFBF8] border border-[#D9CEBC] text-sm focus:outline-none focus:border-[#1C2621]"
              />
              <div className="flex gap-2">
                {(["all", "yes", "no"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilterStatus(status)}
                    className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] border cursor-pointer ${
                      filterStatus === status
                        ? "bg-[#1C2621] text-[#F6F3EC] border-[#1C2621]"
                        : "bg-[#FCFBF8] text-[#6A635A] border-[#D9CEBC]"
                    }`}
                  >
                    {status === "all"
                      ? "Todos"
                      : status === "yes"
                      ? "Confirmados"
                      : "Ausentes"}
                  </button>
                ))}
              </div>
            </div>

            {filteredRsvps.length === 0 ? (
              <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-12 text-center text-sm text-[#6A635A]">
                Nenhuma resposta registrada ainda.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRsvps.map((r) => (
                  <div
                    key={r.id}
                    className="bg-[#FCFBF8] border border-[#DFD7C8] p-6 flex flex-col md:flex-row md:items-start justify-between gap-4"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-3">
                        <h3 className="font-serif text-2xl text-[#1C2621]">
                          {r.name}
                        </h3>
                        <span
                          className={`px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] ${
                            r.attending
                              ? "bg-[#1C2621] text-[#F6F3EC]"
                              : "bg-[#EFE9DC] text-[#8A5A44]"
                          }`}
                        >
                          {r.attending
                            ? `Confirmado (${r.guestsCount})`
                            : "Não comparecerá"}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-[#6A635A]">
                        {r.email && <span>E-mail: {r.email}</span>}
                        {r.phone && <span>Tel: {r.phone}</span>}
                        {r.companions && (
                          <span>Acompanhantes: {r.companions}</span>
                        )}
                        {r.dietary && <span>Restrições: {r.dietary}</span>}
                      </div>

                      {r.message && (
                        <p className="mt-3 p-4 bg-[#F6F3EC] border-l-2 border-[#C4A47C] font-serif italic text-base text-[#1C2621]">
                          &ldquo;{r.message}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex md:flex-col items-end justify-between gap-3 shrink-0">
                      <span className="font-mono text-[10px] text-[#8A7355]">
                        {new Date(r.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDelete(r.id, "rsvp")}
                        className="p-2 text-[#8A5A44] hover:bg-[#EFE9DC] transition-colors cursor-pointer"
                        title="Remover"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Capsule Tab */}
        {tab === "capsule" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.capsule.map((c) => (
              <div
                key={c.id}
                className="bg-[#FCFBF8] border border-[#DFD7C8] p-6 flex flex-col justify-between"
              >
                <p className="font-serif italic text-xl text-[#1C2621]">
                  &ldquo;{c.prediction}&rdquo;
                </p>
                <div className="mt-6 pt-4 border-t border-[#EFE9DC] flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A7355]">
                    {c.author} · {c.relationship}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(c.id, "capsule")}
                    className="text-[#8A5A44] hover:opacity-70 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Playlist Tab */}
        {tab === "playlist" && (
          <div className="space-y-3">
            {data.playlist.map((s) => (
              <div
                key={s.id}
                className="bg-[#FCFBF8] border border-[#DFD7C8] p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <Music className="w-4 h-4 text-[#9C7E54]" />
                  <div>
                    <p className="font-medium text-sm text-[#1C2621]">
                      {s.title} — {s.artist}
                    </p>
                    <p className="text-xs text-[#6A635A]">
                      Indicado por {s.suggestedBy}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-[#8A7355]">
                    {s.votes} votos
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id, "song")}
                    className="text-[#8A5A44] hover:opacity-70 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Quiz Tab */}
        {tab === "quiz" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {data.quizScores.length === 0 ? (
              <p className="text-sm text-[#6A635A]">
                Ninguém completou o quiz ainda.
              </p>
            ) : (
              data.quizScores.map((q) => (
                <div
                  key={q.id}
                  className="bg-[#FCFBF8] border border-[#DFD7C8] p-6 flex items-center gap-4"
                >
                  <Award className="w-6 h-6 text-[#9C7E54] shrink-0" />
                  <div>
                    <p className="font-serif text-xl text-[#1C2621]">
                      {q.guestName}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A7355]">
                      {q.score}/{q.total} · {q.title}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </main>
  );
}
