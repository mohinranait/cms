import "server-only";
import { siteConfig } from "@/config/site";
import type { EmailMessage } from "./send";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

/** A short transactional email with one call-to-action button. */
function actionEmail({
  to,
  subject,
  greeting,
  intro,
  action,
  url,
  outro,
}: {
  to: string;
  subject: string;
  greeting: string;
  intro: string;
  action: string;
  url: string;
  outro: string;
}): EmailMessage {
  const text = `${greeting}\n\n${intro}\n\n${action}: ${url}\n\n${outro}\n\n— ${siteConfig.name}`;
  const html = `<!doctype html>
<html><body style="margin:0;background:#f4f4f5;font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#18181b">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:12px;padding:32px">
        <tr><td style="font-size:18px;font-weight:600;padding-bottom:24px">${escapeHtml(siteConfig.name)}</td></tr>
        <tr><td style="font-size:15px;line-height:1.6;padding-bottom:8px">${escapeHtml(greeting)}</td></tr>
        <tr><td style="font-size:15px;line-height:1.6;padding-bottom:24px">${escapeHtml(intro)}</td></tr>
        <tr><td style="padding-bottom:24px">
          <a href="${escapeHtml(url)}" style="display:inline-block;background:#18181b;color:#ffffff;text-decoration:none;font-size:15px;font-weight:500;padding:12px 20px;border-radius:8px">${escapeHtml(action)}</a>
        </td></tr>
        <tr><td style="font-size:13px;line-height:1.6;color:#71717a;padding-bottom:16px">${escapeHtml(outro)}</td></tr>
        <tr><td style="font-size:12px;line-height:1.6;color:#a1a1aa;word-break:break-all">${escapeHtml(url)}</td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
  return { to, subject, text, html };
}

export function verifyEmailMessage(to: string, name: string, url: string): EmailMessage {
  return actionEmail({
    to,
    subject: `Verify your email for ${siteConfig.name}`,
    greeting: `Hi ${name},`,
    intro: "Please confirm that this is your email address.",
    action: "Verify email",
    url,
    outro: "The link is valid for 24 hours. If you didn't create an account, you can ignore this email.",
  });
}

export function resetPasswordMessage(to: string, name: string, url: string): EmailMessage {
  return actionEmail({
    to,
    subject: `Reset your ${siteConfig.name} password`,
    greeting: `Hi ${name},`,
    intro: "We received a request to reset your password. Choose a new one with the button below.",
    action: "Reset password",
    url,
    outro: "The link is valid for 1 hour and can be used once. If you didn't ask for this, you can ignore this email; your password stays the same.",
  });
}
