import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function GET() {
  const db = readDb();
  return NextResponse.json({ notes: db.capsule });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const author = String(body.author || "").trim();
    const relationship = String(body.relationship || "Amigo").trim();
    const prediction = String(body.prediction || "").trim();

    if (!author || !prediction) {
      return NextResponse.json(
        { error: "Preencha seu nome e sua mensagem para a cápsula." },
        { status: 400 }
      );
    }

    const db = readDb();
    const note = {
      id: `cap-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author,
      relationship: relationship || "Convidado",
      prediction,
      createdAt: new Date().toISOString(),
    };
    db.capsule.unshift(note);
    writeDb(db);

    return NextResponse.json({ ok: true, note }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Erro ao selar mensagem na cápsula." },
      { status: 500 }
    );
  }
}
