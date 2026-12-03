"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Disc3, Plus, ArrowUp, Radio } from "lucide-react";
import {
  subscribePlaylistFirebase,
  addSongFirebase,
  upvoteSongFirebase,
  downvoteSongFirebase,
} from "@/lib/firestoreService";
import type { PlaylistSong } from "@/lib/db";

const VOTES_STORAGE_KEY = "bk_wedding_jukebox_votes_v1";

export default function PlaylistJukebox() {
  const [songs, setSongs] = useState<PlaylistSong[]>([]);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [suggestedBy, setSuggestedBy] = useState("");
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [votingId, setVotingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(VOTES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setVotedIds(parsed);
      }
    } catch {
      // ignore storage errors
    }

    const unsubscribe = subscribePlaylistFirebase(
      (liveSongs) => {
        setSongs(liveSongs);
        setError("");
      },
      () => {
        setError(
          "Conectando à playlist em tempo real... verifique as regras do Firestore."
        );
      }
    );

    return () => unsubscribe();
  }, []);

  const persistVotes = (next: string[]) => {
    setVotedIds(next);
    try {
      localStorage.setItem(VOTES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !artist.trim()) return;
    setSubmitting(true);
    setError("");
    try {
      const created = await addSongFirebase({ title, artist, suggestedBy });
      persistVotes([...votedIds, created.id]);
      setTitle("");
      setArtist("");
      setSuggestedBy("");
    } catch {
      setError(
        "Não foi possível adicionar a música. Verifique as regras do Firestore."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleVote = async (id: string) => {
    if (votingId === id) return;
    setVotingId(id);
    const alreadyVoted = votedIds.includes(id);

    try {
      if (alreadyVoted) {
        persistVotes(votedIds.filter((v) => v !== id));
        await downvoteSongFirebase(id);
      } else {
        persistVotes([...votedIds, id]);
        await upvoteSongFirebase(id);
      }
    } catch {
      setError("Não foi possível registrar o voto agora.");
    } finally {
      setVotingId(null);
    }
  };

  return (
    <div className="bg-[#1D3224] text-[#FDFBF2] p-6 sm:p-10 border border-[#2B4734]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#F3D34A]">
              Interação 04 — Trilha Sonora Colaborativa
            </p>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 bg-[#15241A] border border-[#F3D34A]/40 font-mono text-[9px] uppercase tracking-[0.2em] text-[#FBF3C9]">
              <Radio className="w-3 h-3 text-[#F3D34A] animate-pulse" />
              Ao Vivo
            </span>
          </div>
          <h3 className="font-serif text-3xl sm:text-4xl font-light mt-2">
            Jukebox da Recepção &amp; Pista de Dança
          </h3>
          <p className="text-sm text-[#F7F1DA]/80 mt-2 max-w-lg">
            Indique músicas para a recepção ou para a pista de dança e vote nas
            suas favoritas. A lista atualiza em tempo real para todos os
            convidados.
          </p>
        </div>

        <div className="hidden sm:flex items-center justify-center w-16 h-16 rounded-full border border-[#F3D34A]/45 bg-[#15241A] shrink-0">
          <Disc3 className="w-8 h-8 text-[#F3D34A] animate-[spin_9s_linear_infinite]" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-8">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#F3D34A] mb-2">
              Nome da Música
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: The Craving (Jenna's Version)"
              className="w-full px-4 py-3 bg-[#15241A] border border-[#2B4734] text-sm text-[#FDFBF2] placeholder:text-[#7D8C7D] focus:outline-none focus:border-[#F3D34A]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#F3D34A] mb-2">
                Artista / Banda
              </label>
              <input
                type="text"
                required
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Ex: Twenty One Pilots"
                className="w-full px-4 py-3 bg-[#15241A] border border-[#2B4734] text-sm text-[#FDFBF2] placeholder:text-[#7D8C7D] focus:outline-none focus:border-[#F3D34A]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#F3D34A] mb-2">
                Indicado por
              </label>
              <input
                type="text"
                value={suggestedBy}
                onChange={(e) => setSuggestedBy(e.target.value)}
                placeholder="Seu nome"
                className="w-full px-4 py-3 bg-[#15241A] border border-[#2B4734] text-sm text-[#FDFBF2] placeholder:text-[#7D8C7D] focus:outline-none focus:border-[#F3D34A]"
              />
            </div>
          </div>

          {error && <p className="text-xs text-[#E5988B]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#F3D34A] text-[#1D3224] font-mono text-[10px] uppercase tracking-[0.24em] font-semibold hover:bg-[#FCE373] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {submitting ? "Adicionando..." : "Adicionar à Pista"}
          </button>
        </form>

        <div
          data-lenis-prevent
          className="space-y-2.5 max-h-[320px] overflow-y-auto pr-2"
        >
          {songs.map((song, idx) => {
            const voted = votedIds.includes(song.id);
            return (
              <motion.div
                key={song.id}
                layout
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-between gap-4 px-4 py-3.5 bg-[#15241A]/85 border border-[#2B4734]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono text-xs text-[#F3D34A] w-5">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#FDFBF2] truncate">
                      {song.title}
                    </p>
                    <p className="text-xs text-[#B9C2B3] truncate">
                      {song.artist} · por {song.suggestedBy}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleToggleVote(song.id)}
                  disabled={votingId === song.id}
                  title={voted ? "Clique para remover voto" : "Votar nesta música"}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 border font-mono text-[11px] transition-colors cursor-pointer ${
                    voted
                      ? "border-[#F3D34A] bg-[#F3D34A] text-[#1D3224] font-semibold"
                      : "border-[#2B4734] text-[#FBF3C9] hover:border-[#F3D34A]"
                  }`}
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span>{Math.max(0, song.votes)}</span>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
