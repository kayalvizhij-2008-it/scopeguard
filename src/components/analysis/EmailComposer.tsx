"use client";

import { useState } from "react";
import { Send, Paperclip, Copy, Eye, EyeOff } from "lucide-react";
import { Card, CardTitle } from "@/components/ui/Card";
import { Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/providers";
import { isValidEmail, parseEmailList } from "@/lib/utils";
import { reportBase64 } from "@/lib/pdf/report";
import type { AnalysisResult } from "@/types";

export function EmailComposer({
  analysis,
  smtpConfigured,
}: {
  analysis: AnalysisResult;
  smtpConfigured: boolean;
}) {
  const { toast } = useToast();
  const [to, setTo] = useState("");
  const [cc, setCc] = useState("");
  const [bcc, setBcc] = useState("");
  const [subject, setSubject] = useState(analysis.changeOrderEmail.subject);
  const [body, setBody] = useState(analysis.changeOrderEmail.body);
  const [attachPdf, setAttachPdf] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const copyBody = async () => {
    await navigator.clipboard.writeText(`Subject: ${subject}\n\n${body}`);
    toast("Email copied to clipboard.", "success");
  };

  const send = async () => {
    const recipients = parseEmailList(to);
    if (recipients.length === 0 || !recipients.every(isValidEmail)) {
      toast("Enter at least one valid recipient email.", "error");
      return;
    }
    setSending(true);
    setStatus(null);
    try {
      const payload: Record<string, unknown> = { to, cc, bcc, subject, body };
      if (attachPdf) {
        payload.attachmentName = `ScopeGuard-${analysis.projectName.replace(/\s+/g, "-")}.pdf`;
        payload.attachmentBase64 = reportBase64(analysis);
      }
      const res = await fetch("/api/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || "Failed to send email");
      setStatus({ ok: true, msg: `Sent to ${recipients.join(", ")}` });
      toast("Email sent successfully!", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send email";
      setStatus({ ok: false, msg });
      toast(msg, "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <Card>
      <div className="mb-4 flex items-center justify-between">
        <CardTitle>Send change-order email</CardTitle>
        {smtpConfigured ? (
          <Badge className="border-scope-in/20 bg-scope-in/10 text-scope-in">SMTP ready</Badge>
        ) : (
          <Badge className="border-brand-secondary/20 bg-brand-secondary/10 text-brand-secondary">
            SMTP not configured
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        <Input
          id="to"
          label="Client email (To)"
          placeholder="client@company.com"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <Input id="cc" label="CC" placeholder="optional, comma-separated" value={cc} onChange={(e) => setCc(e.target.value)} />
          <Input id="bcc" label="BCC" placeholder="optional, comma-separated" value={bcc} onChange={(e) => setBcc(e.target.value)} />
        </div>
        <Input id="subject" label="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="body" className="text-sm font-medium text-brand-text dark:text-[#e7ece9]">
              Message
            </label>
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1 text-xs text-brand-primary hover:underline dark:text-brand-accent"
            >
              {showPreview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {showPreview ? "Edit" : "Preview"}
            </button>
          </div>
          {showPreview ? (
            <div className="min-h-[180px] whitespace-pre-wrap rounded-xl border border-black/10 bg-white p-4 text-sm text-brand-text dark:border-white/10 dark:bg-white/5 dark:text-[#e7ece9]">
              {body}
            </div>
          ) : (
            <Textarea id="body" value={body} onChange={(e) => setBody(e.target.value)} rows={9} />
          )}
        </div>

        <label className="flex items-center gap-2 text-sm text-brand-text dark:text-[#e7ece9]">
          <input
            type="checkbox"
            checked={attachPdf}
            onChange={(e) => setAttachPdf(e.target.checked)}
            className="h-4 w-4 rounded border-black/20 text-brand-primary focus:ring-brand-primary"
          />
          <Paperclip className="h-4 w-4 text-brand-muted" /> Attach PDF report
        </label>

        {status && (
          <div
            className={`rounded-xl border p-3 text-sm ${
              status.ok
                ? "border-scope-in/20 bg-scope-in/5 text-scope-in"
                : "border-scope-out/20 bg-scope-out/5 text-scope-out"
            }`}
          >
            {status.ok ? "✓ " : "✕ "}
            {status.msg}
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button onClick={send} loading={sending} className="flex-1">
            <Send className="h-4 w-4" /> Send email
          </Button>
          <Button variant="outline" onClick={copyBody}>
            <Copy className="h-4 w-4" /> Copy
          </Button>
        </div>
        {!smtpConfigured && (
          <p className="text-xs text-brand-muted">
            Add <code className="rounded bg-black/5 px-1 dark:bg-white/10">SMTP_HOST</code>,{" "}
            <code className="rounded bg-black/5 px-1 dark:bg-white/10">SMTP_USER</code> and{" "}
            <code className="rounded bg-black/5 px-1 dark:bg-white/10">SMTP_PASSWORD</code> to your
            environment to send real emails (Gmail, Outlook, Zoho, SendGrid, SES, etc.).
          </p>
        )}
      </div>
    </Card>
  );
}
