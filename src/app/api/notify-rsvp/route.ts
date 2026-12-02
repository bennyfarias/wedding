import { NextResponse } from "next/server";
import { sendRsvpNotificationEmail } from "@/lib/mailer";
import type { RsvpEntry } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as RsvpEntry;
    const status = await sendRsvpNotificationEmail(body);
    return NextResponse.json({ ok: true, emailSent: status.sent });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
