import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { env } from "@/lib/env";

export type EmailMessage = {
  to: string;
  subject: string;
  /** Plain-text body */
  text: string;
  /** HTML body */
  html: string;
};

let transporter: Transporter | null = null;

function getTransporter(): Transporter | null {
  if (!env.SMTP_URL) return null;
  transporter ??= nodemailer.createTransport(env.SMTP_URL);
  return transporter;
}

/**
 * Sends an email. Without SMTP_URL the message is written to the server log,
 * so every flow can be tested locally. Never throws: a failed email must not
 * break the action that triggered it.
 */
export async function sendEmail(message: EmailMessage): Promise<{ ok: boolean }> {
  const transport = getTransporter();
  if (!transport) {
    console.info(
      `\n[email] SMTP_URL is not set; not sent.\n  To: ${message.to}\n  Subject: ${message.subject}\n\n${message.text}\n`,
    );
    return { ok: true };
  }
  try {
    await transport.sendMail({ from: env.EMAIL_FROM, ...message });
    return { ok: true };
  } catch (err) {
    console.error("[email] sending failed:", err);
    return { ok: false };
  }
}
