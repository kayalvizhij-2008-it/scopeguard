"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/providers";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { loginUser, loginWithGoogle, usingSupabaseAuth } from "@/lib/auth/client";

export default function LoginPage() {
  const router = useRouter();
  const { toast } = useToast();
  const setUser = useAuthStore((s) => s.setUser);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await loginUser(email, password);
    setLoading(false);
    if (!res.ok) {
      toast(res.error ?? "Login failed", "error");
      return;
    }
    if (res.user) setUser(res.user);
    toast("Welcome back!", "success");
    router.push("/dashboard");
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your ScopeGuard workspace."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-semibold text-brand-primary hover:underline dark:text-brand-accent">
            Sign up
          </Link>
        </>
      }
    >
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
        <Input
          id="password"
          type="password"
          label="Password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm text-brand-primary hover:underline dark:text-brand-accent">
            Forgot password?
          </Link>
        </div>
        <Button type="submit" loading={loading} className="w-full">
          Log in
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

      <p className="mt-6 text-center text-xs text-brand-muted">
        Just exploring?{" "}
        <Link href="/analyze" className="font-medium text-brand-primary hover:underline dark:text-brand-accent">
          Run the demo without an account
        </Link>
      </p>
    </AuthShell>
  );
}
