import nodemailer, { type Transporter } from "nodemailer";
import { getEnv } from "@/lib/config/env";

let transporter: Transporter | undefined;

function getTransporter(): Transporter {
  if (transporter) return transporter;

  const env = getEnv();
  if (!env.EMAIL_USER || !env.EMAIL_APP_PASSWORD) {
    throw new Error(
      "Email is not configured: set EMAIL_USER and EMAIL_APP_PASSWORD in the environment.",
    );
  }

  transporter = nodemailer.createTransport({
    service: "gmail",
    auth: { user: env.EMAIL_USER, pass: env.EMAIL_APP_PASSWORD },
  });
  return transporter;
}

function layout(bodyHtml: string): string {
  return `
    <div style="font-family: -apple-system, Helvetica, Arial, sans-serif; background:#ffffff; color:#0a0a0a; padding:32px;">
      <div style="max-width:480px; margin:0 auto; border:1px solid #e5e5e5; border-radius:10px; padding:32px;">
        <p style="font-weight:700; font-size:18px; margin:0 0 24px;">AI Marketing Platform</p>
        ${bodyHtml}
      </div>
    </div>
  `;
}

function button(href: string, label: string): string {
  return `<a href="${href}" style="display:inline-block; background:#0a0a0a; color:#ffffff; text-decoration:none; font-weight:600; padding:12px 20px; border-radius:10px; margin:16px 0;">${label}</a>`;
}

async function sendMail(to: string, subject: string, html: string, text: string) {
  const env = getEnv();
  await getTransporter().sendMail({
    from: env.EMAIL_FROM_ADDRESS ?? env.EMAIL_USER,
    to,
    subject,
    html,
    text,
  });
}

export async function sendVerificationEmail(to: string, name: string, rawToken: string): Promise<void> {
  const env = getEnv();
  const link = `${env.APP_BASE_URL}/verify-email?token=${encodeURIComponent(rawToken)}`;

  await sendMail(
    to,
    "Verify your email address",
    layout(`
      <p>Hi ${escapeHtml(name)},</p>
      <p>Confirm your email address to finish setting up your account.</p>
      ${button(link, "Verify email")}
      <p style="color:#525252; font-size:13px;">This link expires in ${env.EMAIL_VERIFICATION_TTL}. If you didn't create this account, you can ignore this email.</p>
    `),
    `Hi ${name},\n\nConfirm your email address by opening this link:\n${link}\n\nThis link expires in ${env.EMAIL_VERIFICATION_TTL}. If you didn't create this account, you can ignore this email.`,
  );
}

export async function sendPasswordResetEmail(to: string, name: string, rawToken: string): Promise<void> {
  const env = getEnv();
  const link = `${env.APP_BASE_URL}/reset-password?token=${encodeURIComponent(rawToken)}`;

  await sendMail(
    to,
    "Reset your password",
    layout(`
      <p>Hi ${escapeHtml(name)},</p>
      <p>We received a request to reset your password.</p>
      ${button(link, "Reset password")}
      <p style="color:#525252; font-size:13px;">This link expires in ${env.PASSWORD_RESET_TTL}. If you didn't request this, you can safely ignore this email — your password won't change.</p>
    `),
    `Hi ${name},\n\nReset your password by opening this link:\n${link}\n\nThis link expires in ${env.PASSWORD_RESET_TTL}. If you didn't request this, you can safely ignore this email.`,
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
