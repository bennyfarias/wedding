import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

function isAuthorized(req: Request): boolean {
  const expected = process.env.ADMIN_PASSWORD || "BK2027";
  const provided = req.headers.get("x-admin-password") || "";
  return provided === expected;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const db = readDb();
  const confirmedRsvps = db.rsvps.filter((r) => r.attending);
  const declinedRsvps = db.rsvps.filter((r) => !r.attending);
  const totalConfirmedPeople = confirmedRsvps.reduce(
    (sum, r) => sum + r.guestsCount,
    0
  );

  const listConfirmed = db.guests.filter((g) => g.status === "confirmado").length;
  const listDeclined = db.guests.filter((g) => g.status === "recusado").length;
  const listPending = db.guests.filter((g) => g.status === "pendente").length;
  const listLikelyNo = db.guests.filter((g) => g.likelihood === "nao").length;

  return NextResponse.json({
    stats: {
      totalGuestsInList: db.guests.length,
      listConfirmed,
      listDeclined,
      listPending,
      listLikelyNo,
      totalResponses: db.rsvps.length,
      confirmedResponses: confirmedRsvps.length,
      declinedResponses: declinedRsvps.length,
      totalConfirmedPeople,
      totalSongs: db.playlist.length,
      totalCapsuleNotes: db.capsule.length,
      totalQuizPlays: db.quizScores.length,
    },
    guests: db.guests,
    rsvps: db.rsvps,
    playlist: [...db.playlist].sort((a, b) => b.votes - a.votes),
    capsule: db.capsule,
    quizScores: db.quizScores,
  });
}

export async function PATCH(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const guestId = String(body.guestId || "");
    const status = body.status as "pendente" | "confirmado" | "recusado";

    if (!guestId || !["pendente", "confirmado", "recusado"].includes(status)) {
      return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
    }

    const db = readDb();
    const guest = db.guests.find((g) => g.id === guestId);
    if (!guest) {
      return NextResponse.json(
        { error: "Convidado não encontrado." },
        { status: 404 }
      );
    }

    guest.status = status;
    guest.confirmedAt =
      status === "pendente" ? undefined : new Date().toISOString();
    writeDb(db);

    return NextResponse.json({ ok: true, guest });
  } catch {
    return NextResponse.json(
      { error: "Erro ao atualizar convidado." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  const type = searchParams.get("type") || "rsvp";

  if (!id) {
    return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });
  }

  const db = readDb();
  if (type === "rsvp") {
    db.rsvps = db.rsvps.filter((r) => r.id !== id);
  } else if (type === "capsule") {
    db.capsule = db.capsule.filter((c) => c.id !== id);
  } else if (type === "song") {
    db.playlist = db.playlist.filter((s) => s.id !== id);
  }
  writeDb(db);

  return NextResponse.json({ ok: true });
}
