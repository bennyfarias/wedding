import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  const sorted = [...db.playlist].sort((a, b) => b.votes - a.votes);
  return NextResponse.json({ songs: sorted });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    const artist = String(body.artist || "").trim();
    const suggestedBy = String(body.suggestedBy || "Convidado").trim();

    if (!title || !artist) {
      return NextResponse.json(
        { error: "Informe o nome da música e o artista." },
        { status: 400 }
      );
    }

    const db = readDb();
    const song = {
      id: `song-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      artist,
      suggestedBy: suggestedBy || "Convidado",
      votes: 1,
      createdAt: new Date().toISOString(),
    };
    db.playlist.unshift(song);
    writeDb(db);

    return NextResponse.json({ ok: true, song }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao adicionar música." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const db = readDb();
    const song = db.playlist.find((s) => s.id === id);
    if (!song) {
      return NextResponse.json(
        { error: "Música não encontrada." },
        { status: 404 }
      );
    }
    song.votes += 1;
    writeDb(db);
    return NextResponse.json({ ok: true, song });
  } catch {
    return NextResponse.json(
      { error: "Erro ao registrar voto." },
      { status: 500 }
    );
  }
}
