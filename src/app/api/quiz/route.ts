import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  const top = [...db.quizScores]
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  return NextResponse.json({ scores: top });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const guestName = String(body.guestName || "").trim();
    const score = Number(body.score || 0);
    const total = Number(body.total || 5);
    const title = String(body.title || "Convidado Especial").trim();

    if (!guestName) {
      return NextResponse.json(
        { error: "Informe seu nome para registrar a pontuação." },
        { status: 400 }
      );
    }

    const db = readDb();
    const entry = {
      id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      guestName,
      score,
      total,
      title,
      createdAt: new Date().toISOString(),
    };
    db.quizScores.unshift(entry);
    writeDb(db);

    return NextResponse.json({ ok: true, entry }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao salvar resultado do quiz." },
      { status: 500 }
    );
  }
}
