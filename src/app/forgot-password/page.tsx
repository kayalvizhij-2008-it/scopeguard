"use client";

import { useState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/providers";
import { sendPasswordReset } from "@/lib/auth/client";

export default function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await sendPasswordReset(email);
    setLoading(false);
    if (!res.ok) {
      toast(res.error ?? "Could not send reset link", "error");
      return;
    }
    setSent(true);
    toast("Password reset link sent.", "success");
  };

  return (
    <AuthShell
      title="Reset your password"
      subtitle="We'll email you a link to set a new password."
      footer={
        <Link href="/login" className="font-semibold text-brand-primary hover:underline dark:text-brand-accent">
          Back to login
        </Link>
      }
    >
      {sent ? (
        <div className="rounded-xl border border-scope-in/20 bg-scope-in/5 p-4 text-sm text-brand-text dark:text-[#e7ece9]">
          If an account exists for <span className="font-semibold">{email}</span>, a reset link is on its way.
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <Input
            id="email"
            type="email"
            label="Email"
            placeholder="you@agency.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" loading={loading} className="w-full">
            Send reset link
          </Button>
        </form>
      )}
    </AuthShell>
  );
}
