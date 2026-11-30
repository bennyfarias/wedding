"use client";

import { useEffect, useState } from "react";
import { Disc3, Plus, ArrowUp } from "lucide-react";

interface PlaylistSong {
  id: string;
  title: string;
  artist: string;
  suggestedBy: string;
  votes: number;
}

export default function PlaylistJukebox() {
  const [songs, setSongs] = useState<PlaylistSong[]>([]);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [suggestedBy, setSuggestedBy] = useState("");
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/playlist")
      .then((r) => r.json())
      .then((d) => setSongs(d.songs || []))
      .catch(() => {});
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !artist.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/playlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, artist, suggestedBy }),
      });
      const data = await res.json();
      if (res.ok && data.song) {
        setSongs((prev) => [data.song, ...prev]);
        setTitle("");
        setArtist("");
        setSuggestedBy("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (id: string) => {
    if (votedIds.includes(id)) return;
    setVotedIds((prev) => [...prev, id]);
    setSongs((prev) =>
      prev
        .map((s) => (s.id === id ? { ...s, votes: s.votes + 1 } : s))
        .sort((a, b) => b.votes - a.votes)
    );
    await fetch("/api/playlist", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    }).catch(() => {});
  };

  return (
    <div className="bg-[#1C2621] text-[#F6F3EC] p-8 sm:p-10 border border-[#2D3B32]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#C4A47C]">
            Interação 04 — Trilha Sonora Colaborativa
          </p>
          <h3 className="font-serif text-3xl sm:text-4xl font-light mt-2">
            Jukebox da Recepção
          </h3>
          <p className="text-sm text-[#D9CEBC]/80 mt-2 max-w-lg">
            Indique a música que não pode faltar na pista ou vote nas faixas já
            escolhidas pelos convidados.
          </p>
        </div>

        <div className="hidden sm:flex items-center justify-center w-16 h-16 rounded-full border border-[#C4A47C]/40 bg-[#141A16]">
          <Disc3 className="w-8 h-8 text-[#C4A47C] animate-[spin_9s_linear_infinite]" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.05fr] gap-8">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C4A47C] mb-2">
              Nome da Música
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Evidências"
              className="w-full px-4 py-3 bg-[#141A16] border border-[#2D3B32] text-sm text-[#F6F3EC] placeholder:text-[#6A635A] focus:outline-none focus:border-[#C4A47C]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C4A47C] mb-2">
                Artista / Banda
              </label>
              <input
                type="text"
                required
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                placeholder="Ex: Chitãozinho & Xororó"
                className="w-full px-4 py-3 bg-[#141A16] border border-[#2D3B32] text-sm text-[#F6F3EC] placeholder:text-[#6A635A] focus:outline-none focus:border-[#C4A47C]"
              />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-[0.2em] text-[#C4A47C] mb-2">
                Indicado por
              </label>
              <input
                type="text"
                value={suggestedBy}
                onChange={(e) => setSuggestedBy(e.target.value)}
                placeholder="Seu nome"
                className="w-full px-4 py-3 bg-[#141A16] border border-[#2D3B32] text-sm text-[#F6F3EC] placeholder:text-[#6A635A] focus:outline-none focus:border-[#C4A47C]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#C4A47C] text-[#141A16] font-mono text-[10px] uppercase tracking-[0.24em] font-medium hover:bg-[#D9CEBC] transition-colors disabled:opacity-50 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {submitting ? "Adicionando..." : "Adicionar à Pista"}
          </button>
        </form>

        <div className="space-y-2.5 max-h-[290px] overflow-y-auto pr-2">
          {songs.map((song, idx) => {
            const voted = votedIds.includes(song.id);
            return (
              <div
                key={song.id}
                className="flex items-center justify-between gap-4 px-4 py-3.5 bg-[#141A16]/80 border border-[#2D3B32]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <span className="font-mono text-xs text-[#C4A47C] w-5">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#F6F3EC] truncate">
                      {song.title}
                    </p>
                    <p className="text-xs text-[#A39B8F] truncate">
                      {song.artist} · por {song.suggestedBy}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleVote(song.id)}
                  disabled={voted}
                  className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 border font-mono text-[11px] transition-colors cursor-pointer ${
                    voted
                      ? "border-[#C4A47C] bg-[#C4A47C] text-[#141A16]"
                      : "border-[#2D3B32] text-[#D9CEBC] hover:border-[#C4A47C]"
                  }`}
                >
                  <ArrowUp className="w-3 h-3" />
                  <span>{song.votes}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
