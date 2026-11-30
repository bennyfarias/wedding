import { NextResponse } from "next/server";
import { readDb, writeDb, type RsvpEntry } from "@/lib/db";
import { sendRsvpNotificationEmail } from "@/lib/mailer";

export async function GET() {
  const db = readDb();
  const confirmedGuests = db.rsvps
    .filter((r) => r.attending)
    .reduce((acc, r) => acc + r.guestsCount, 0);

  return NextResponse.json({
    totalResponses: db.rsvps.length,
    confirmedGuests,
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim();
    const phone = String(body.phone || "").trim();
    const attending = Boolean(body.attending);
    const guestsCount = attending
      ? Math.max(1, Math.min(10, Number(body.guestsCount || 1)))
      : 0;
    const companions = String(body.companions || "").trim();
    const dietary = String(body.dietary || "").trim();
    const message = String(body.message || "").trim();

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Por favor, informe seu nome completo." },
        { status: 400 }
      );
    }

    const entry: RsvpEntry = {
      id: `rsvp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name,
      email,
      phone,
      attending,
      guestsCount,
      companions,
      dietary,
      message,
      createdAt: new Date().toISOString(),
    };

    const db = readDb();
    db.rsvps.unshift(entry);
    writeDb(db);

    const emailStatus = await sendRsvpNotificationEmail(entry);

    return NextResponse.json(
      {
        ok: true,
        entry,
        emailSent: emailStatus.sent,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Não foi possível registrar sua confirmação." },
      { status: 500 }
    );
  }
}
