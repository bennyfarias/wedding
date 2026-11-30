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

  return NextResponse.json({
    stats: {
      totalResponses: db.rsvps.length,
      confirmedResponses: confirmedRsvps.length,
      declinedResponses: declinedRsvps.length,
      totalConfirmedPeople,
      totalSongs: db.playlist.length,
      totalCapsuleNotes: db.capsule.length,
      totalQuizPlays: db.quizScores.length,
    },
    rsvps: db.rsvps,
    playlist: [...db.playlist].sort((a, b) => b.votes - a.votes),
    capsule: db.capsule,
    quizScores: db.quizScores,
  });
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
