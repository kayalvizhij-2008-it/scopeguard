import nodemailer from "nodemailer";
import { isValidEmail, parseEmailList } from "@/lib/utils";
import type { EmailSendRequest } from "@/types";

export function isSmtpConfigured(): boolean {
  return !!(
    process.env.SMTP_HOST?.trim() &&
    process.env.SMTP_USER?.trim() &&
    process.env.SMTP_PASSWORD?.trim()
  );
}

function createTransport() {
  const port = Number(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.toLowerCase() === "true"
    : port === 465;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  });
}

export interface SendResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}

function bodyToHtml(body: string): string {
  const escaped = body
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
  return `<div style="font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.6;color:#2B2B2B;white-space:pre-wrap">${escaped}</div>`;
}

export async function sendChangeOrderEmail(req: EmailSendRequest): Promise<SendResult> {
  const to = parseEmailList(req.to);
  if (to.length === 0 || !to.every(isValidEmail)) {
    return { ok: false, error: "Please provide at least one valid recipient email address." };
  }
  const cc = req.cc ? parseEmailList(req.cc) : [];
  const bcc = req.bcc ? parseEmailList(req.bcc) : [];
  if (![...cc, ...bcc].every(isValidEmail)) {
    return { ok: false, error: "One or more CC/BCC addresses are invalid." };
  }
  if (!req.subject?.trim()) {
    return { ok: false, error: "Subject is required." };
  }

  if (!isSmtpConfigured()) {
    return {
      ok: false,
      error:
        "SMTP is not configured. Set SMTP_HOST, SMTP_USER and SMTP_PASSWORD in your environment to send real emails.",
    };
  }

  const fromEmail = process.env.FROM_EMAIL?.trim() || process.env.SMTP_USER?.trim();
  const fromName = process.env.FROM_NAME?.trim() || "ScopeGuard";

  try {
    const transporter = createTransport();
    const attachments =
      req.attachmentBase64 && req.attachmentName
        ? [
            {
              filename: req.attachmentName,
              content: Buffer.from(req.attachmentBase64.split(",").pop() ?? req.attachmentBase64, "base64"),
              contentType: "application/pdf",
            },
          ]
        : undefined;

    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromEmail}>`,
      to,
      cc: cc.length ? cc : undefined,
      bcc: bcc.length ? bcc : undefined,
      subject: req.subject,
      text: req.body,
      html: bodyToHtml(req.body),
      attachments,
    });
    return { ok: true, messageId: info.messageId };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to send email via SMTP.",
    };
  }
}
