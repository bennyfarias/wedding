import nodemailer from "nodemailer";
import type { RsvpEntry } from "./db";

export async function sendRsvpNotificationEmail(entry: RsvpEntry): Promise<{
  sent: boolean;
  reason?: string;
}> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const to = process.env.COUPLE_EMAIL;
  const from = process.env.SMTP_FROM || user;

  if (!host || !user || !pass || !to) {
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });

    const statusLabel = entry.attending
      ? "Presença Confirmada"
      : "Não Poderá Comparecer";

    const html = `
      <div style="font-family: Georgia, serif; background:#F6F3EC; padding:32px; color:#181614;">
        <div style="max-width:560px; margin:0 auto; background:#FFFFFF; border:1px solid #DFD7C8; padding:32px;">
          <p style="font-size:11px; letter-spacing:0.22em; text-transform:uppercase; color:#8A7355; margin:0 0 8px;">
            Benjamin &amp; Kimberly — 10.04.2027
          </p>
          <h1 style="font-size:24px; font-weight:400; margin:0 0 24px; color:#1C2621;">
            Nova resposta de RSVP: ${statusLabel}
          </h1>
          <table style="width:100%; border-collapse:collapse; font-family: sans-serif; font-size:14px;">
            <tr><td style="padding:8px 0; color:#6B655D;">Convidado</td><td style="padding:8px 0; font-weight:600;">${entry.name}</td></tr>
            <tr><td style="padding:8px 0; color:#6B655D;">E-mail</td><td style="padding:8px 0;">${entry.email || "—"}</td></tr>
            <tr><td style="padding:8px 0; color:#6B655D;">Telefone</td><td style="padding:8px 0;">${entry.phone || "—"}</td></tr>
            <tr><td style="padding:8px 0; color:#6B655D;">Total de Pessoas</td><td style="padding:8px 0;">${entry.attending ? entry.guestsCount : 0}</td></tr>
            <tr><td style="padding:8px 0; color:#6B655D;">Acompanhantes</td><td style="padding:8px 0;">${entry.companions || "—"}</td></tr>
            <tr><td style="padding:8px 0; color:#6B655D;">Restrições Alimentares</td><td style="padding:8px 0;">${entry.dietary || "Nenhuma"}</td></tr>
          </table>
          ${
            entry.message
              ? `<div style="margin-top:24px; padding:16px; background:#F6F3EC; border-left:2px solid #9C7E54;">
                  <p style="font-size:11px; letter-spacing:0.15em; text-transform:uppercase; color:#8A7355; margin:0 0 6px;">Recado para os Noivos</p>
                  <p style="margin:0; font-style:italic; line-height:1.6;">"${entry.message}"</p>
                </div>`
              : ""
          }
        </div>
      </div>
    `;

    await transporter.sendMail({
      from,
      to,
      subject: `[RSVP] ${entry.name} — ${statusLabel}`,
      html,
    });

    return { sent: true };
  } catch (err) {
    console.error("Erro ao enviar e-mail de RSVP:", err);
    return { sent: false, reason: "SMTP_ERROR" };
  }
}
