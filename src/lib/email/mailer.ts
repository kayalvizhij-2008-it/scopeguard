import nodemailer from "nodemailer";
import { isValidEmail, parseEmailList } from "@/lib/utils";
import type { EmailSendRequest } from "@/types";
import type { BuiltEmailResult } from "@/types/email";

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

function joinForMail(values: string[] | undefined): string {
  if (!values || values.length === 0) return "";
  // Gmail expects comma-separated recipients
  return values.join(",");
}

function encodeMailComponent(value: string): string {
  return encodeURIComponent(value || "");
}

export function buildChangeOrderEmail(req: EmailSendRequest): BuiltEmailResult | { ok: false; error: string } {
  const to = parseEmailList(req.to);
  if (to.length === 0 || !to.every(isValidEmail)) {
    return { ok: false, error: "Please provide at least one valid recipient email address." };
  }
  const cc = req.cc ? parseEmailList(req.cc) : [];
  const bcc = req.bcc ? parseEmailList(req.bcc) : [];
  if (![...cc, ...bcc].every(isValidEmail)) {
    return { ok: false, error: "One or more CC/BCC addresses are invalid." };
  }
  if (!req.subject?.trim()) return { ok: false, error: "Subject is required." };

  // Build Gmail compose URL (keeps fields editable)
  const gmailBase = "https://mail.google.com/mail/";
  const params: Record<string, string> = {
    view: "cm",
    fs: "1",
    to: joinForMail(to),
    cc: joinForMail(cc),
    bcc: joinForMail(bcc),
    su: req.subject,
    body: req.body,
  };
  // Build query string while skipping empty values
  const qs = Object.entries(params)
    .filter(([, v]) => v && v.length > 0)
    .map(([k, v]) => `${k}=${encodeMailComponent(v)}`)
    .join("&");

  const gmailComposeUrl = `${gmailBase}?${qs}`;

  // mailto fallback
  const mailtoBase = `mailto:${encodeMailComponent(joinForMail(to))}`;
  const mailtoParams: string[] = [];
  if (req.subject) mailtoParams.push(`subject=${encodeMailComponent(req.subject)}`);
  if (req.body) mailtoParams.push(`body=${encodeMailComponent(req.body)}`);
  if (cc.length) mailtoParams.push(`cc=${encodeMailComponent(joinForMail(cc))}`);
  if (bcc.length) mailtoParams.push(`bcc=${encodeMailComponent(joinForMail(bcc))}`);
  const mailtoUrl = mailtoParams.length ? `${mailtoBase}?${mailtoParams.join("&")}` : mailtoBase;

  const email: EmailSendRequest = {
    to: joinForMail(to),
    cc: cc.length ? joinForMail(cc) : undefined,
    bcc: bcc.length ? joinForMail(bcc) : undefined,
    subject: req.subject,
    body: req.body,
    attachmentName: req.attachmentName,
    attachmentBase64: req.attachmentBase64,
  };

  return {
    ok: true,
    email,
    links: {
      gmailComposeUrl,
      mailtoUrl,
    },
  };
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
      error: "SMTP is not configured. The app can open a Gmail draft or use mailto as a fallback.",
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
