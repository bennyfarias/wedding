"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  fetchAllGuests,
  fetchAllRsvpsFirebase,
  fetchPlaylistFirebase,
  fetchCapsuleFirebase,
  fetchQuizScoresFirebase,
  updateGuestStatusFirebase,
  deleteRsvpFirebase,
  deleteCapsuleNoteFirebase,
  deleteSongFirebase,
  seedOfficialGuestsToFirestore,
} from "@/lib/firestoreService";
import type { InvitedGuest } from "@/lib/guests";
import type {
  RsvpEntry,
  PlaylistSong,
  CapsuleNote,
  QuizScore,
} from "@/lib/db";
import {
  Lock,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Download,
  Trash2,
  ArrowLeft,
  RefreshCw,
  Music,
  Award,
  LogOut,
  CloudUpload,
} from "lucide-react";

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [guests, setGuests] = useState<InvitedGuest[]>([]);
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [playlist, setPlaylist] = useState<PlaylistSong[]>([]);
  const [capsule, setCapsule] = useState<CapsuleNote[]>([]);
  const [quizScores, setQuizScores] = useState<QuizScore[]>([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");
  const [syncMessage, setSyncMessage] = useState("");

  const [tab, setTab] = useState<
    "guests" | "rsvp" | "capsule" | "playlist" | "quiz"
  >("guests");

  const [guestSearch, setGuestSearch] = useState("");
  const [guestGroupFilter, setGuestGroupFilter] = useState("all");
  const [guestStatusFilter, setGuestStatusFilter] = useState<
    "all" | "confirmado" | "pendente" | "recusado" | "likely_no"
  >("all");

  const [rsvpFilterStatus, setRsvpFilterStatus] = useState<
    "all" | "yes" | "no"
  >("all");
  const [rsvpSearch, setRsvpSearch] = useState("");

  const loadAllData = useCallback(async () => {
    setDataLoading(true);
    setDataError("");
    try {
      const [gList, rList, pList, cList, qList] = await Promise.all([
        fetchAllGuests(),
        fetchAllRsvpsFirebase(),
        fetchPlaylistFirebase(),
        fetchCapsuleFirebase(),
        fetchQuizScoresFirebase(),
      ]);
      setGuests(gList);
      setRsvps(rList);
      setPlaylist(pList);
      setCapsule(cList);
      setQuizScores(qList);
    } catch {
      setDataError(
        "Erro ao ler dados do Firestore. Verifique se o Cloud Firestore está ativo e com as regras de firestore.rules publicadas."
      );
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        loadAllData();
      }
    });
    return () => unsub();
  }, [loadAllData]);

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);
    try {
      if (authMode === "login") {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      } else {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
        setAuthError("E-mail ou senha incorretos.");
      } else if (code === "auth/email-already-in-use") {
        setAuthError("Este e-mail já está cadastrado. Use a aba Entrar.");
      } else if (code === "auth/weak-password") {
        setAuthError("A senha precisa ter pelo menos 6 caracteres.");
      } else if (code === "auth/operation-not-allowed") {
        setAuthError(
          "Ative o provedor E-mail/Senha em Authentication > Sign-in method no Firebase Console."
        );
      } else {
        setAuthError("Não foi possível autenticar. Verifique o Firebase Auth.");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError("");
    setAuthLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (code === "auth/operation-not-allowed") {
        setAuthError(
          "Ative o provedor Google em Authentication > Sign-in method no Firebase Console."
        );
      } else if (code !== "auth/popup-closed-by-user") {
        setAuthError("Não foi possível entrar com o Google.");
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setGuests([]);
    setRsvps([]);
  };

  const handleSyncOfficialList = async () => {
    setSyncMessage("Sincronizando...");
    try {
      const total = await seedOfficialGuestsToFirestore();
      setSyncMessage(
        `Lista oficial atualizada: ${total} convidados sincronizados no Cloud Firestore.`
      );
      await loadAllData();
      setTimeout(() => setSyncMessage(""), 4500);
    } catch {
      setSyncMessage("Erro ao sincronizar. Verifique as regras do Firestore.");
    }
  };

  const handleGuestStatusChange = async (
    guestId: string,
    status: "pendente" | "confirmado" | "recusado"
  ) => {
    setGuests((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, status } : g))
    );
    await updateGuestStatusFirebase(guestId, status).catch(() => {});
  };

  const handleDelete = async (
    id: string,
    type: "rsvp" | "capsule" | "song"
  ) => {
    if (!confirm("Deseja remover este registro do Firebase?")) return;
    if (type === "rsvp") {
      await deleteRsvpFirebase(id);
      setRsvps((prev) => prev.filter((r) => r.id !== id));
    } else if (type === "capsule") {
      await deleteCapsuleNoteFirebase(id);
      setCapsule((prev) => prev.filter((c) => c.id !== id));
    } else if (type === "song") {
      await deleteSongFirebase(id);
      setPlaylist((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const exportGuestsCsv = () => {
    const headers = [
      "Nome",
      "Grupo",
      "Status",
      "Probabilidade de Comparecer",
    ];
    const rows = guests.map((g) => [
      g.name,
      g.group,
      g.status === "confirmado"
        ? "Confirmado"
        : g.status === "recusado"
        ? "Não vai"
        : "Pendente",
      g.likelihood === "nao" ? "Não" : "Provável",
    ]);
    const csv = [headers, ...rows]
      .map((row) =>
        row.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "lista-convidados-benjamin-kimberly.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!authReady) {
    return (
      <main className="min-h-screen bg-[#141A16] text-[#F6F3EC] flex items-center justify-center p-6">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#C4A47C]">
          Conectando ao Firebase...
        </p>
      </main>
    );
  }

  if (!user) {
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
            Firebase Authentication
          </p>
          <h1 className="font-serif text-3xl font-light mt-2">
            Painel dos Noivos
          </h1>
          <p className="text-xs text-[#A39B8F] mt-2 leading-relaxed">
            Entre com sua conta Firebase para gerenciar a lista oficial de
            convidados, confirmações, recados e interações em tempo real.
          </p>

          <div className="mt-6 grid grid-cols-2 border border-[#2D3B32]">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setAuthError("");
              }}
              className={`py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] cursor-pointer ${
                authMode === "login"
                  ? "bg-[#C4A47C] text-[#141A16] font-medium"
                  : "text-[#A39B8F]"
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setAuthError("");
              }}
              className={`py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] cursor-pointer ${
                authMode === "register"
                  ? "bg-[#C4A47C] text-[#141A16] font-medium"
                  : "text-[#A39B8F]"
              }`}
            >
              Criar Conta
            </button>
          </div>

          <form onSubmit={handleEmailAuth} className="mt-6 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail dos noivos"
              className="w-full px-4 py-3.5 bg-[#141A16] border border-[#2D3B32] text-sm text-[#F6F3EC] focus:outline-none focus:border-[#C4A47C]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha (mínimo 6 caracteres)"
              className="w-full px-4 py-3.5 bg-[#141A16] border border-[#2D3B32] text-sm text-[#F6F3EC] focus:outline-none focus:border-[#C4A47C]"
            />
            {authError && (
              <p className="text-xs text-[#E5988B] leading-relaxed">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-[#C4A47C] text-[#141A16] font-mono text-[10px] uppercase tracking-[0.24em] font-medium hover:bg-[#D9CEBC] transition-colors cursor-pointer disabled:opacity-50"
            >
              {authLoading
                ? "Autenticando..."
                : authMode === "login"
                ? "Entrar no Painel"
                : "Criar Conta de Administrador"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#2D3B32]" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#6A635A]">
              ou
            </span>
            <div className="h-px flex-1 bg-[#2D3B32]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authLoading}
            className="w-full py-3 border border-[#2D3B32] text-[#F6F3EC] font-mono text-[10px] uppercase tracking-[0.22em] hover:border-[#C4A47C] transition-colors cursor-pointer"
          >
            Entrar com Google
          </button>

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

  const listConfirmed = guests.filter((g) => g.status === "confirmado").length;
  const listDeclined = guests.filter((g) => g.status === "recusado").length;
  const listPending = guests.filter((g) => g.status === "pendente").length;
  const listLikelyNo = guests.filter((g) => g.likelihood === "nao").length;
  const totalConfirmedPeople = rsvps
    .filter((r) => r.attending)
    .reduce((sum, r) => sum + r.guestsCount, 0);

  const allGroups = Array.from(new Set(guests.map((g) => g.group)));

  const filteredGuests = guests.filter((g) => {
    if (guestGroupFilter !== "all" && g.group !== guestGroupFilter) return false;
    if (guestStatusFilter === "likely_no" && g.likelihood !== "nao")
      return false;
    if (
      guestStatusFilter !== "all" &&
      guestStatusFilter !== "likely_no" &&
      g.status !== guestStatusFilter
    ) {
      return false;
    }
    if (
      guestSearch.trim() &&
      !`${g.name} ${g.group}`
        .toLowerCase()
        .includes(guestSearch.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredRsvps = rsvps.filter((r) => {
    if (rsvpFilterStatus === "yes" && !r.attending) return false;
    if (rsvpFilterStatus === "no" && r.attending) return false;
    if (
      rsvpSearch.trim() &&
      !`${r.name} ${r.companions} ${r.email} ${r.message}`
        .toLowerCase()
        .includes(rsvpSearch.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <main className="min-h-screen bg-[#F6F3EC] text-[#181614] pb-20">
      <header className="bg-[#1C2621] text-[#F6F3EC] border-b border-[#2D3B32] px-6 py-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C4A47C]">
              Painel Firebase — {user.email}
            </p>
            <h1 className="font-serif text-3xl font-light mt-1">
              Benjamin &amp; Kimberly
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSyncOfficialList}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#C4A47C]/50 text-[#C4A47C] font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-[#C4A47C] hover:text-[#141A16] transition-colors cursor-pointer"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              Sincronizar Lista (123)
            </button>
            <button
              type="button"
              onClick={loadAllData}
              disabled={dataLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#2D3B32] font-mono text-[10px] uppercase tracking-[0.18em] hover:border-[#C4A47C] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${dataLoading ? "animate-spin" : ""}`}
              />
              Atualizar
            </button>
            <button
              type="button"
              onClick={exportGuestsCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#C4A47C] text-[#141A16] font-mono text-[10px] uppercase tracking-[0.18em] font-medium hover:bg-[#D9CEBC] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#2D3B32] font-mono text-[10px] uppercase tracking-[0.18em] hover:border-[#C4A47C]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#2D3B32] text-[#E5988B] font-mono text-[10px] uppercase tracking-[0.18em] hover:border-[#E5988B] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        {syncMessage && (
          <div className="mb-6 px-5 py-3.5 bg-[#1C2621] text-[#F6F3EC] font-mono text-xs border-l-2 border-[#C4A47C]">
            {syncMessage}
          </div>
        )}
        {dataError && (
          <div className="mb-6 px-5 py-3.5 bg-[#F4E7E2] text-[#8A3B2E] text-xs border border-[#D8B2A6]">
            {dataError}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
          <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6">
            <div className="flex items-center justify-between text-[#8A7355]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Lista Oficial
              </span>
              <Users className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1C2621] mt-3">
              {guests.length}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">
              {listLikelyNo} marcados como provável não
            </p>
          </div>

          <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6">
            <div className="flex items-center justify-between text-[#2D3B32]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Confirmados
              </span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1C2621] mt-3">
              {listConfirmed}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">
              {totalConfirmedPeople} pessoas via RSVP online
            </p>
          </div>

          <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6">
            <div className="flex items-center justify-between text-[#9C7E54]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Pendentes
              </span>
              <Clock className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1C2621] mt-3">
              {listPending}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">aguardando resposta</p>
          </div>

          <div className="bg-[#FCFBF8] border border-[#DFD7C8] p-6">
            <div className="flex items-center justify-between text-[#8A5A44]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Não Vão
              </span>
              <XCircle className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1C2621] mt-3">
              {listDeclined}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">
              {capsule.length} votos · {playlist.length} músicas
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#DFD7C8] mb-8">
          {[
            { id: "guests", label: `Lista Oficial (${guests.length})` },
            { id: "rsvp", label: `Respostas & Recados (${rsvps.length})` },
            { id: "capsule", label: `Cápsula do Tempo (${capsule.length})` },
            { id: "playlist", label: `Playlist (${playlist.length})` },
            { id: "quiz", label: `Quiz (${quizScores.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-4 py-3 font-mono text-[10px] uppercase tracking-[0.2em] border-b-2 transition-colors cursor-pointer ${
                tab === t.id
                  ? "border-[#1C2621] text-[#1C2621] font-medium"
                  : "border-transparent text-[#6A635A] hover:text-[#1C2621]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Official Guest List Tab */}
        {tab === "guests" && (
          <div>
            <div className="flex flex-col lg:flex-row gap-3 justify-between mb-6">
              <div className="flex flex-col sm:flex-row gap-3 flex-1">
                <input
                  type="text"
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder="Buscar convidado por nome..."
                  className="w-full sm:max-w-xs px-4 py-2.5 bg-[#FCFBF8] border border-[#D9CEBC] text-sm focus:outline-none focus:border-[#1C2621]"
                />
                <select
                  value={guestGroupFilter}
                  onChange={(e) => setGuestGroupFilter(e.target.value)}
                  className="px-4 py-2.5 bg-[#FCFBF8] border border-[#D9CEBC] text-sm focus:outline-none focus:border-[#1C2621]"
                >
                  <option value="all">Todos os Grupos</option>
                  {allGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { k: "all", l: "Todos" },
                    { k: "confirmado", l: "Confirmados" },
                    { k: "pendente", l: "Pendentes" },
                    { k: "recusado", l: "Não vão" },
                    { k: "likely_no", l: "Prob.: Não" },
                  ] as const
                ).map((s) => (
                  <button
                    key={s.k}
                    type="button"
                    onClick={() => setGuestStatusFilter(s.k)}
                    className={`px-3 py-2 font-mono text-[10px] uppercase tracking-[0.16em] border cursor-pointer ${
                      guestStatusFilter === s.k
                        ? "bg-[#1C2621] text-[#F6F3EC] border-[#1C2621]"
                        : "bg-[#FCFBF8] text-[#6A635A] border-[#D9CEBC]"
                    }`}
                  >
                    {s.l}
                  </button>
                ))}
              </div>
            </div>

            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#8A7355] mb-3">
              Exibindo {filteredGuests.length} de {guests.length} convidados
            </p>

            <div className="bg-[#FCFBF8] border border-[#DFD7C8] divide-y divide-[#EFE9DC]">
              {filteredGuests.map((g) => (
                <div
                  key={g.id}
                  className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-serif text-xl text-[#1C2621]">
                      {g.name}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 bg-[#F6F3EC] border border-[#DFD7C8] text-[#6A635A]">
                      {g.group}
                    </span>
                    {g.likelihood === "nao" && (
                      <span className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 bg-[#F4E7E2] text-[#8A5A44]">
                        Probabilidade: Não
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {(
                      [
                        { key: "confirmado", label: "Confirmado" },
                        { key: "pendente", label: "Pendente" },
                        { key: "recusado", label: "Não vai" },
                      ] as const
                    ).map((opt) => {
                      const active = g.status === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleGuestStatusChange(g.id, opt.key)}
                          className={`px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                            active
                              ? opt.key === "confirmado"
                                ? "bg-[#1C2621] text-[#F6F3EC] border-[#1C2621]"
                                : opt.key === "recusado"
                                ? "bg-[#8A5A44] text-[#F6F3EC] border-[#8A5A44]"
                                : "bg-[#C4A47C] text-[#141A16] border-[#C4A47C]"
                              : "bg-transparent text-[#6A635A] border-[#DFD7C8] hover:border-[#1C2621]"
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RSVP Tab */}
        {tab === "rsvp" && (
          <div>
            <div className="flex flex-col sm:flex-row gap-4 justify-between mb-6">
              <input
                type="text"
                value={rsvpSearch}
                onChange={(e) => setRsvpSearch(e.target.value)}
                placeholder="Buscar convidado, acompanhante ou recado..."
                className="w-full sm:max-w-sm px-4 py-2.5 bg-[#FCFBF8] border border-[#D9CEBC] text-sm focus:outline-none focus:border-[#1C2621]"
              />
              <div className="flex gap-2">
                {(["all", "yes", "no"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setRsvpFilterStatus(status)}
                    className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] border cursor-pointer ${
                      rsvpFilterStatus === status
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
                Nenhuma resposta enviada pelo formulário ainda.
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
                        {r.guestGroup && (
                          <span className="px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] bg-[#F6F3EC] border border-[#DFD7C8] text-[#6A635A]">
                            {r.guestGroup}
                          </span>
                        )}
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
            {capsule.map((c) => (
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
            {playlist.map((s) => (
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
            {quizScores.length === 0 ? (
              <p className="text-sm text-[#6A635A]">
                Ninguém completou o quiz ainda.
              </p>
            ) : (
              quizScores.map((q) => (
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
