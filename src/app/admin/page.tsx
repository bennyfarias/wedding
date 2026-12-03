"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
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
  addGuestFirebase,
  updateGuestFirebase,
  deleteGuestFirebase,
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
  Plus,
  Pencil,
  Check,
  X,
} from "lucide-react";

const ALLOWED_ADMIN_EMAILS = (
  process.env.NEXT_PUBLIC_ADMIN_EMAILS || "benjaminfarias60@gmail.com"
)
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);

function isAllowedAdmin(email: string | null | undefined): boolean {
  if (!email) return false;
  return ALLOWED_ADMIN_EMAILS.includes(email.trim().toLowerCase());
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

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

  // Add / Edit guest state
  const [showAddGuest, setShowAddGuest] = useState(false);
  const [newGuestName, setNewGuestName] = useState("");
  const [newGuestGroup, setNewGuestGroup] = useState("Família");
  const [newGuestLikelihood, setNewGuestLikelihood] = useState<
    "provavel" | "nao"
  >("provavel");
  const [newGuestStatus, setNewGuestStatus] = useState<
    "pendente" | "confirmado" | "recusado"
  >("pendente");
  const [guestActionLoading, setGuestActionLoading] = useState(false);
  const [guestActionError, setGuestActionError] = useState("");

  const [editingGuestId, setEditingGuestId] = useState<string | null>(null);
  const [editGuestName, setEditGuestName] = useState("");
  const [editGuestGroup, setEditGuestGroup] = useState("");
  const [editGuestLikelihood, setEditGuestLikelihood] = useState<
    "provavel" | "nao"
  >("provavel");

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
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser && !isAllowedAdmin(currentUser.email)) {
        await signOut(auth);
        setUser(null);
        setAuthError(
          "Acesso negado: esta conta não está autorizada a entrar no painel dos noivos."
        );
        setAuthReady(true);
        return;
      }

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

    if (!isAllowedAdmin(email)) {
      setAuthError("Este e-mail não tem permissão de administrador.");
      return;
    }

    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || "";
      if (
        code === "auth/invalid-credential" ||
        code === "auth/wrong-password" ||
        code === "auth/user-not-found"
      ) {
        setAuthError(
          "E-mail ou senha incorretos (ou usuário ainda não criado no Firebase Console > Authentication > Users)."
        );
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

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newGuestName.trim();
    const trimmedGroup = newGuestGroup.trim() || "Família";
    if (trimmedName.length < 2) {
      setGuestActionError("Informe o nome do convidado (mínimo 2 caracteres).");
      return;
    }

    const norm = (s: string) =>
      s
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim();
    const duplicate = guests.find(
      (g) =>
        norm(g.name) === norm(trimmedName) &&
        norm(g.group) === norm(trimmedGroup)
    );
    if (duplicate) {
      setGuestActionError(
        `Já existe "${duplicate.name}" no grupo "${duplicate.group}". Use outro grupo ou edite o convidado existente.`
      );
      return;
    }

    setGuestActionLoading(true);
    setGuestActionError("");
    try {
      const created = await addGuestFirebase({
        name: trimmedName,
        group: trimmedGroup,
        likelihood: newGuestLikelihood,
        status: newGuestStatus,
      });
      setGuests((prev) => [...prev, created]);
      setNewGuestName("");
      setNewGuestLikelihood("provavel");
      setNewGuestStatus("pendente");
      setShowAddGuest(false);
      setSyncMessage(`Convidado "${created.name}" adicionado ao Firebase.`);
      setTimeout(() => setSyncMessage(""), 3500);
    } catch {
      setGuestActionError(
        "Não foi possível adicionar o convidado. Verifique sua permissão no Firebase."
      );
    } finally {
      setGuestActionLoading(false);
    }
  };

  const startEditGuest = (guest: InvitedGuest) => {
    setEditingGuestId(guest.id);
    setEditGuestName(guest.name);
    setEditGuestGroup(guest.group);
    setEditGuestLikelihood(guest.likelihood);
    setGuestActionError("");
  };

  const cancelEditGuest = () => {
    setEditingGuestId(null);
    setEditGuestName("");
    setEditGuestGroup("");
    setGuestActionError("");
  };

  const handleSaveEditGuest = async (guestId: string) => {
    const trimmedName = editGuestName.trim();
    const trimmedGroup = editGuestGroup.trim() || "Família";
    if (trimmedName.length < 2) {
      setGuestActionError("O nome precisa ter pelo menos 2 caracteres.");
      return;
    }

    setGuestActionLoading(true);
    setGuestActionError("");
    try {
      await updateGuestFirebase(guestId, {
        name: trimmedName,
        group: trimmedGroup,
        likelihood: editGuestLikelihood,
      });
      setGuests((prev) =>
        prev.map((g) =>
          g.id === guestId
            ? {
                ...g,
                name: trimmedName,
                group: trimmedGroup,
                likelihood: editGuestLikelihood,
              }
            : g
        )
      );
      setEditingGuestId(null);
      setSyncMessage(`Convidado "${trimmedName}" atualizado.`);
      setTimeout(() => setSyncMessage(""), 3500);
    } catch {
      setGuestActionError(
        "Não foi possível salvar a edição. Verifique sua permissão no Firebase."
      );
    } finally {
      setGuestActionLoading(false);
    }
  };

  const handleDeleteGuest = async (guest: InvitedGuest) => {
    if (
      !confirm(
        `Deseja apagar "${guest.name}" (${guest.group}) permanentemente da lista no Firebase?`
      )
    ) {
      return;
    }
    setGuestActionLoading(true);
    setGuestActionError("");
    try {
      await deleteGuestFirebase(guest.id);
      setGuests((prev) => prev.filter((g) => g.id !== guest.id));
      if (editingGuestId === guest.id) {
        setEditingGuestId(null);
      }
      setSyncMessage(`Convidado "${guest.name}" removido da lista.`);
      setTimeout(() => setSyncMessage(""), 3500);
    } catch {
      setGuestActionError(
        "Não foi possível apagar o convidado. Verifique sua permissão no Firebase."
      );
    } finally {
      setGuestActionLoading(false);
    }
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
      <main className="min-h-screen bg-[#15241A] text-[#FDFBF2] flex items-center justify-center p-6">
        <p className="font-mono text-xs uppercase tracking-[0.28em] text-[#F3D34A]">
          Conectando ao Firebase...
        </p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-[#15241A] text-[#FDFBF2] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#1D3224] border border-[#2B4734] p-8 sm:p-10">
          <div className="flex items-center justify-between mb-8">
            <span className="font-serif text-2xl tracking-[0.16em]">
              B <span className="italic text-[#F3D34A]">&amp;</span> K
            </span>
            <Lock className="w-4 h-4 text-[#F3D34A]" />
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.26em] text-[#F3D34A]">
            Firebase Authentication
          </p>
          <h1 className="font-serif text-3xl font-light mt-2">
            Painel dos Noivos
          </h1>
          <p className="text-xs text-[#A39B8F] mt-2 leading-relaxed">
            Acesso exclusivo para contas autorizadas dos noivos via Firebase
            Authentication.
          </p>

          <form onSubmit={handleEmailAuth} className="mt-6 space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E-mail autorizado dos noivos"
              className="w-full px-4 py-3.5 bg-[#15241A] border border-[#2B4734] text-sm text-[#FDFBF2] focus:outline-none focus:border-[#F3D34A]"
            />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Senha"
              className="w-full px-4 py-3.5 bg-[#15241A] border border-[#2B4734] text-sm text-[#FDFBF2] focus:outline-none focus:border-[#F3D34A]"
            />
            {authError && (
              <p className="text-xs text-[#E5988B] leading-relaxed">
                {authError}
              </p>
            )}
            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 bg-[#F3D34A] text-[#15241A] font-mono text-[10px] uppercase tracking-[0.24em] font-medium hover:bg-[#E2D6A7] transition-colors cursor-pointer disabled:opacity-50"
            >
              {authLoading ? "Autenticando..." : "Entrar no Painel"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-[#2B4734]" />
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#6A635A]">
              ou
            </span>
            <div className="h-px flex-1 bg-[#2B4734]" />
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authLoading}
            className="w-full py-3 border border-[#2B4734] text-[#FDFBF2] font-mono text-[10px] uppercase tracking-[0.22em] hover:border-[#F3D34A] transition-colors cursor-pointer"
          >
            Entrar com Google
          </button>

          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-[#A39B8F] hover:text-[#FDFBF2]"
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
  const guestById = new Map(guests.map((g) => [g.id, g]));
  const totalConfirmedPeople = rsvps
    .filter((r) => {
      if (r.guestId && guestById.has(r.guestId)) {
        return guestById.get(r.guestId)?.status === "confirmado";
      }
      return r.attending;
    })
    .reduce((sum, r) => sum + Math.max(1, r.guestsCount), 0);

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
    <main className="min-h-screen bg-[#FDFBF2] text-[#181614] pb-20">
      <header className="bg-[#1D3224] text-[#FDFBF2] border-b border-[#2B4734] px-6 py-6">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#F3D34A]">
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
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#F3D34A]/50 text-[#F3D34A] font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-[#F3D34A] hover:text-[#15241A] transition-colors cursor-pointer"
            >
              <CloudUpload className="w-3.5 h-3.5" />
              Sincronizar Lista (123)
            </button>
            <button
              type="button"
              onClick={loadAllData}
              disabled={dataLoading}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#2B4734] font-mono text-[10px] uppercase tracking-[0.18em] hover:border-[#F3D34A] cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${dataLoading ? "animate-spin" : ""}`}
              />
              Atualizar
            </button>
            <button
              type="button"
              onClick={exportGuestsCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 bg-[#F3D34A] text-[#15241A] font-mono text-[10px] uppercase tracking-[0.18em] font-medium hover:bg-[#E2D6A7] cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              CSV
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#2B4734] font-mono text-[10px] uppercase tracking-[0.18em] hover:border-[#F3D34A]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Site
            </Link>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 border border-[#2B4734] text-[#E5988B] font-mono text-[10px] uppercase tracking-[0.18em] hover:border-[#E5988B] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 mt-8">
        {syncMessage && (
          <div className="mb-6 px-5 py-3.5 bg-[#1D3224] text-[#FDFBF2] font-mono text-xs border-l-2 border-[#F3D34A]">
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
          <div className="bg-[#FFFEFA] border border-[#E8DFBE] p-6">
            <div className="flex items-center justify-between text-[#9A7B16]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Lista Oficial
              </span>
              <Users className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1D3224] mt-3">
              {guests.length}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">
              {listLikelyNo} marcados como provável não
            </p>
          </div>

          <div className="bg-[#FFFEFA] border border-[#E8DFBE] p-6">
            <div className="flex items-center justify-between text-[#2B4734]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Confirmados
              </span>
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1D3224] mt-3">
              {listConfirmed}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">
              {totalConfirmedPeople} pessoas via RSVP online
            </p>
          </div>

          <div className="bg-[#FFFEFA] border border-[#E8DFBE] p-6">
            <div className="flex items-center justify-between text-[#B8931E]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Pendentes
              </span>
              <Clock className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1D3224] mt-3">
              {listPending}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">aguardando resposta</p>
          </div>

          <div className="bg-[#FFFEFA] border border-[#E8DFBE] p-6">
            <div className="flex items-center justify-between text-[#8A5A44]">
              <span className="font-mono text-[10px] uppercase tracking-[0.2em]">
                Não Vão
              </span>
              <XCircle className="w-4 h-4" />
            </div>
            <p className="font-serif text-4xl text-[#1D3224] mt-3">
              {listDeclined}
            </p>
            <p className="text-xs text-[#6A635A] mt-1">
              {capsule.length} votos · {playlist.length} músicas
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E8DFBE] mb-8">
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
                  ? "border-[#1D3224] text-[#1D3224] font-medium"
                  : "border-transparent text-[#6A635A] hover:text-[#1D3224]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Official Guest List Tab */}
        {tab === "guests" && (
          <div>
            <datalist id="guest-groups-datalist">
              {Array.from(
                new Set([
                  ...allGroups,
                  "Pais",
                  "Família",
                  "Testemunha",
                  "Demoiselle",
                  "Igreja",
                  "Amigos",
                  "Criança",
                ])
              ).map((group) => (
                <option key={group} value={group} />
              ))}
            </datalist>

            <div className="flex flex-col lg:flex-row gap-3 justify-between mb-6">
              <div className="flex flex-col sm:flex-row gap-3 flex-1">
                <input
                  type="text"
                  value={guestSearch}
                  onChange={(e) => setGuestSearch(e.target.value)}
                  placeholder="Buscar convidado por nome..."
                  className="w-full sm:max-w-xs px-4 py-2.5 bg-[#FFFEFA] border border-[#E2D6A7] text-sm focus:outline-none focus:border-[#1D3224]"
                />
                <select
                  value={guestGroupFilter}
                  onChange={(e) => setGuestGroupFilter(e.target.value)}
                  className="px-4 py-2.5 bg-[#FFFEFA] border border-[#E2D6A7] text-sm focus:outline-none focus:border-[#1D3224]"
                >
                  <option value="all">Todos os Grupos</option>
                  {allGroups.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => {
                    setShowAddGuest((v) => !v);
                    setGuestActionError("");
                  }}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1D3224] text-[#F3D34A] font-mono text-[10px] uppercase tracking-[0.18em] hover:bg-[#2B4734] transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Adicionar Convidado</span>
                </button>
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
                        ? "bg-[#1D3224] text-[#FDFBF2] border-[#1D3224]"
                        : "bg-[#FFFEFA] text-[#6A635A] border-[#E2D6A7]"
                    }`}
                  >
                    {s.l}
                  </button>
                ))}
              </div>
            </div>

            {showAddGuest && (
              <form
                onSubmit={handleAddGuest}
                className="mb-6 bg-[#FFFEFA] border border-[#E2D6A7] border-t-2 border-t-[#E8C43A] p-5 sm:p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#9A7B16]">
                    Novo Convidado na Lista Oficial
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowAddGuest(false)}
                    className="p-1 text-[#6A635A] hover:text-[#1D3224] cursor-pointer"
                    aria-label="Fechar formulário"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#6A635A] mb-1.5">
                      Nome *
                    </label>
                    <input
                      type="text"
                      required
                      value={newGuestName}
                      onChange={(e) => setNewGuestName(e.target.value)}
                      placeholder="Ex: Levi Rocha"
                      className="w-full px-3.5 py-2.5 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#181614] focus:outline-none focus:border-[#1D3224]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#6A635A] mb-1.5">
                      Grupo / Categoria *
                    </label>
                    <input
                      type="text"
                      required
                      list="guest-groups-datalist"
                      value={newGuestGroup}
                      onChange={(e) => setNewGuestGroup(e.target.value)}
                      placeholder="Ex: Família, Igreja..."
                      className="w-full px-3.5 py-2.5 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#181614] focus:outline-none focus:border-[#1D3224]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#6A635A] mb-1.5">
                      Probabilidade
                    </label>
                    <select
                      value={newGuestLikelihood}
                      onChange={(e) =>
                        setNewGuestLikelihood(
                          e.target.value as "provavel" | "nao"
                        )
                      }
                      className="w-full px-3.5 py-2.5 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#181614] focus:outline-none focus:border-[#1D3224]"
                    >
                      <option value="provavel">Provável</option>
                      <option value="nao">Provável: Não</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[9px] uppercase tracking-[0.18em] text-[#6A635A] mb-1.5">
                      Status Inicial
                    </label>
                    <select
                      value={newGuestStatus}
                      onChange={(e) =>
                        setNewGuestStatus(
                          e.target.value as
                            | "pendente"
                            | "confirmado"
                            | "recusado"
                        )
                      }
                      className="w-full px-3.5 py-2.5 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#181614] focus:outline-none focus:border-[#1D3224]"
                    >
                      <option value="pendente">Pendente</option>
                      <option value="confirmado">Confirmado</option>
                      <option value="recusado">Não vai</option>
                    </select>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={guestActionLoading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1D3224] text-[#FDFBF2] font-mono text-[10px] uppercase tracking-[0.2em] hover:bg-[#2B4734] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-3.5 h-3.5 text-[#F3D34A]" />
                    <span>
                      {guestActionLoading ? "Salvando..." : "Salvar Convidado"}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowAddGuest(false)}
                    className="px-4 py-2.5 border border-[#E2D6A7] text-[#6A635A] font-mono text-[10px] uppercase tracking-[0.18em] hover:border-[#1D3224] hover:text-[#1D3224] cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            {guestActionError && (
              <div className="mb-4 px-4 py-3 bg-[#F4E7E2] text-[#8A3B2E] text-xs border border-[#D8B2A6]">
                {guestActionError}
              </div>
            )}

            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A7B16] mb-3">
              Exibindo {filteredGuests.length} de {guests.length} convidados
            </p>

            <div className="bg-[#FFFEFA] border border-[#E8DFBE] divide-y divide-[#F7F1DA]">
              {filteredGuests.map((g) => {
                const isEditing = editingGuestId === g.id;
                return (
                  <div
                    key={g.id}
                    className="px-5 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
                  >
                    {isEditing ? (
                      <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 flex-1">
                        <input
                          type="text"
                          value={editGuestName}
                          onChange={(e) => setEditGuestName(e.target.value)}
                          placeholder="Nome do convidado"
                          className="flex-1 min-w-[180px] px-3 py-2 bg-[#FDFBF2] border border-[#1D3224] text-sm text-[#181614] focus:outline-none"
                        />
                        <input
                          type="text"
                          list="guest-groups-datalist"
                          value={editGuestGroup}
                          onChange={(e) => setEditGuestGroup(e.target.value)}
                          placeholder="Grupo"
                          className="w-full sm:w-44 px-3 py-2 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#181614] focus:outline-none focus:border-[#1D3224]"
                        />
                        <select
                          value={editGuestLikelihood}
                          onChange={(e) =>
                            setEditGuestLikelihood(
                              e.target.value as "provavel" | "nao"
                            )
                          }
                          className="w-full sm:w-36 px-3 py-2 bg-[#FDFBF2] border border-[#E2D6A7] text-sm text-[#181614] focus:outline-none focus:border-[#1D3224]"
                        >
                          <option value="provavel">Provável</option>
                          <option value="nao">Prob.: Não</option>
                        </select>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={guestActionLoading}
                            onClick={() => handleSaveEditGuest(g.id)}
                            className="inline-flex items-center gap-1 px-3 py-2 bg-[#1D3224] text-[#F3D34A] font-mono text-[9px] uppercase tracking-[0.16em] hover:bg-[#2B4734] cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Salvar</span>
                          </button>
                          <button
                            type="button"
                            onClick={cancelEditGuest}
                            className="inline-flex items-center gap-1 px-3 py-2 border border-[#E2D6A7] text-[#6A635A] font-mono text-[9px] uppercase tracking-[0.16em] hover:border-[#1D3224] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                            <span>Cancelar</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="font-serif text-xl text-[#1D3224]">
                            {g.name}
                          </span>
                          <span className="font-mono text-[9px] uppercase tracking-[0.18em] px-2 py-0.5 bg-[#FDFBF2] border border-[#E8DFBE] text-[#6A635A]">
                            {g.group}
                          </span>
                          {g.likelihood === "nao" && (
                            <span className="font-mono text-[9px] uppercase tracking-[0.16em] px-2 py-0.5 bg-[#F4E7E2] text-[#8A5A44]">
                              Probabilidade: Não
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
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
                                onClick={() =>
                                  handleGuestStatusChange(g.id, opt.key)
                                }
                                className={`px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] border transition-colors cursor-pointer ${
                                  active
                                    ? opt.key === "confirmado"
                                      ? "bg-[#1D3224] text-[#FDFBF2] border-[#1D3224]"
                                      : opt.key === "recusado"
                                      ? "bg-[#8A5A44] text-[#FDFBF2] border-[#8A5A44]"
                                      : "bg-[#F3D34A] text-[#15241A] border-[#F3D34A]"
                                    : "bg-transparent text-[#6A635A] border-[#E8DFBE] hover:border-[#1D3224]"
                                }`}
                              >
                                {opt.label}
                              </button>
                            );
                          })}

                          <span className="hidden sm:inline-block h-4 w-px bg-[#E8DFBE] mx-1" />

                          <button
                            type="button"
                            onClick={() => startEditGuest(g)}
                            title="Editar nome, grupo ou probabilidade"
                            aria-label={`Editar ${g.name}`}
                            className="p-1.5 border border-[#E8DFBE] text-[#5E5C4E] hover:border-[#1D3224] hover:text-[#1D3224] transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={guestActionLoading}
                            onClick={() => handleDeleteGuest(g)}
                            title="Apagar convidado"
                            aria-label={`Apagar ${g.name}`}
                            className="p-1.5 border border-[#E8DFBE] text-[#8A5A44] hover:border-[#8A5A44] hover:bg-[#F4E7E2] transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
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
                className="w-full sm:max-w-sm px-4 py-2.5 bg-[#FFFEFA] border border-[#E2D6A7] text-sm focus:outline-none focus:border-[#1D3224]"
              />
              <div className="flex gap-2">
                {(["all", "yes", "no"] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setRsvpFilterStatus(status)}
                    className={`px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] border cursor-pointer ${
                      rsvpFilterStatus === status
                        ? "bg-[#1D3224] text-[#FDFBF2] border-[#1D3224]"
                        : "bg-[#FFFEFA] text-[#6A635A] border-[#E2D6A7]"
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
              <div className="bg-[#FFFEFA] border border-[#E8DFBE] p-12 text-center text-sm text-[#6A635A]">
                Nenhuma resposta enviada pelo formulário ainda.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredRsvps.map((r) => {
                  const linkedGuest = r.guestId
                    ? guestById.get(r.guestId)
                    : undefined;
                  const displayGroup = linkedGuest?.group || r.guestGroup;
                  const isAttending = linkedGuest
                    ? linkedGuest.status === "confirmado"
                    : r.attending;
                  return (
                    <div
                      key={r.id}
                      className="bg-[#FFFEFA] border border-[#E8DFBE] p-6 flex flex-col md:flex-row md:items-start justify-between gap-4"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="font-serif text-2xl text-[#1D3224]">
                            {linkedGuest?.name || r.name}
                          </h3>
                          {displayGroup && (
                            <span className="px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] bg-[#FDFBF2] border border-[#E8DFBE] text-[#6A635A]">
                              {displayGroup}
                            </span>
                          )}
                          <span
                            className={`px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.2em] ${
                              isAttending
                                ? "bg-[#1D3224] text-[#FDFBF2]"
                                : "bg-[#F7F1DA] text-[#8A5A44]"
                            }`}
                          >
                            {isAttending
                              ? `Confirmado (${Math.max(1, r.guestsCount)})`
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
                        <p className="mt-3 p-4 bg-[#FDFBF2] border-l-2 border-[#F3D34A] font-serif italic text-base text-[#1D3224]">
                          &ldquo;{r.message}&rdquo;
                        </p>
                      )}
                    </div>

                      <div className="flex md:flex-col items-end justify-between gap-3 shrink-0">
                        <span className="font-mono text-[10px] text-[#9A7B16]">
                          {new Date(r.createdAt).toLocaleDateString("pt-BR")}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDelete(r.id, "rsvp")}
                          className="p-2 text-[#8A5A44] hover:bg-[#F7F1DA] transition-colors cursor-pointer"
                          title="Remover"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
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
                className="bg-[#FFFEFA] border border-[#E8DFBE] p-6 flex flex-col justify-between"
              >
                <p className="font-serif italic text-xl text-[#1D3224]">
                  &ldquo;{c.prediction}&rdquo;
                </p>
                <div className="mt-6 pt-4 border-t border-[#F7F1DA] flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A7B16]">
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
                className="bg-[#FFFEFA] border border-[#E8DFBE] p-5 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <Music className="w-4 h-4 text-[#B8931E]" />
                  <div>
                    <p className="font-medium text-sm text-[#1D3224]">
                      {s.title} — {s.artist}
                    </p>
                    <p className="text-xs text-[#6A635A]">
                      Indicado por {s.suggestedBy}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-[#9A7B16]">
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
                  className="bg-[#FFFEFA] border border-[#E8DFBE] p-6 flex items-center gap-4"
                >
                  <Award className="w-6 h-6 text-[#B8931E] shrink-0" />
                  <div>
                    <p className="font-serif text-xl text-[#1D3224]">
                      {q.guestName}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9A7B16]">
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
