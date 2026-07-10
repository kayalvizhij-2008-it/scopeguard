"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/providers";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { registerUser, loginWithGoogle, usingSupabaseAuth } from "@/lib/auth/client";

export default function RegisterPage() {
  const router = useRouter();
  const { toast } = useToast();
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast("Password must be at least 6 characters.", "error");
      return;
    }
    setLoading(true);
    const res = await registerUser(name, email, password);
    setLoading(false);
    if (!res.ok) {
      toast(res.error ?? "Registration failed", "error");
      return;
    }
    if (res.needsConfirmation && !res.user) {
      toast("Check your inbox to confirm your email.", "success");
      router.push("/login");
      return;
    }
    if (res.user) setUser(res.user);
    toast("Account created — welcome to ScopeGuard!", "success");
    router.push("/dashboard");
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Start recovering lost revenue in minutes."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-brand-primary hover:underline dark:text-brand-accent">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input
          id="name"
          label="Full name"
          placeholder="Priya Sharma"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <Input
          id="email"
          type="email"
          label="Email"
          placeholder="you@agency.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          id="password"
          type="password"
          label="Password"
          placeholder="At least 6 characters"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Button type="submit" loading={loading} className="w-full">
          Create account
        </Button>
      </form>

      {usingSupabaseAuth() && (
        <>
          <div className="my-6 flex items-center gap-3 text-xs text-brand-muted">
            <span className="h-px flex-1 bg-black/10 dark:bg-white/10" /> OR <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={async () => {
              const res = await loginWithGoogle();
              if (!res.ok) toast(res.error ?? "Google login failed", "error");
            }}
          >
            Continue with Google
          </Button>
        </>
      )}
    </AuthShell>
  );
}
