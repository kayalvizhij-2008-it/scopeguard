"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { LayoutDashboard, ScanSearch, LogOut, Menu, X, Loader2 } from "lucide-react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { logoutUser } from "@/lib/auth/client";
import { useToast } from "@/components/providers";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/analyze", label: "New Analysis", icon: ScanSearch },
];

export function AppShell({
  children,
  requireAuth = false,
}: {
  children: React.ReactNode;
  requireAuth?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { toast } = useToast();
  const { user, hydrated, setUser } = useAuthStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (requireAuth && hydrated && !user) {
      router.replace("/login");
    }
  }, [requireAuth, hydrated, user, router]);

  const onLogout = async () => {
    await logoutUser();
    setUser(null);
    toast("Logged out.", "info");
    router.push("/");
  };

  if (requireAuth && (!hydrated || !user)) {
    return (
      <div className="grid min-h-screen place-items-center bg-brand-bg dark:bg-[#0b1512]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-primary dark:text-brand-accent" />
      </div>
    );
  }

  const SidebarContent = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-6">
        <Link href="/">
          <Logo />
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-3 py-4">
        {nav.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-brand-primary text-white shadow-sm"
                  : "text-brand-text hover:bg-black/5 dark:text-[#e7ece9] dark:hover:bg-white/5"
              )}
            >
              <item.icon className="h-4.5 w-4.5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-black/5 p-3 dark:border-white/10">
        {user ? (
          <div className="flex items-center gap-3 rounded-xl px-3 py-2">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-brand-primary/10 text-sm font-semibold text-brand-primary dark:bg-brand-accent/10 dark:text-brand-accent">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium text-brand-text dark:text-[#e7ece9]">{user.name}</p>
              <p className="truncate text-xs text-brand-muted">{user.email}</p>
            </div>
            <button
              onClick={onLogout}
              aria-label="Log out"
              className="text-brand-muted hover:text-scope-out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <Link
            href="/login"
            className="flex items-center justify-center gap-2 rounded-xl bg-brand-primary px-3 py-2.5 text-sm font-medium text-white"
          >
            Log in
          </Link>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-bg dark:bg-[#0b1512]">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-black/5 bg-brand-card dark:border-white/10 dark:bg-[#0e1a16] lg:block">
        {SidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 bg-brand-card dark:bg-[#0e1a16]">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-black/5 bg-brand-bg/80 px-4 backdrop-blur dark:border-white/10 dark:bg-[#0b1512]/80 sm:px-6">
          <button
            className="lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="h-6 w-6 text-brand-text dark:text-[#e7ece9]" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-2">
            {mobileOpen && (
              <button onClick={() => setMobileOpen(false)} aria-label="Close menu">
                <X className="h-6 w-6" />
              </button>
            )}
            <ThemeToggle />
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
