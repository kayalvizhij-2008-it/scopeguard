"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck as CheckCircle2, CircleAlert as AlertCircle, Info, X } from "lucide-react";
import { generateId } from "@/lib/utils";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { getSupabaseBrowser } from "@/lib/db/supabase";

/* ----------------------------- Theme ----------------------------- */
type Theme = "light" | "dark";
interface ThemeContextValue {
  theme: Theme;
  toggleTheme: () => void;
}
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within Providers");
  return ctx;
}

/* ----------------------------- Toast ----------------------------- */
type ToastKind = "success" | "error" | "info";
interface Toast {
  id: string;
  kind: ToastKind;
  message: string;
}
interface ToastContextValue {
  toast: (message: string, kind?: ToastKind) => void;
}
const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within Providers");
  return ctx;
}

const toastIcon = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const { hydrate, setUser } = useAuthStore();

  useEffect(() => {
    const stored = (localStorage.getItem("scopeguard.theme") as Theme) || "light";
    setTheme(stored);
    document.documentElement.classList.toggle("dark", stored === "dark");
    hydrate();

    // Subscribe to Supabase auth state changes so session updates are reflected immediately
    const supabase = getSupabaseBrowser();
    if (!supabase) return;

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      (async () => {
        const u = session?.user;
        if (u) {
          setUser({
            id: u.id,
            email: u.email ?? "",
            name: String(u.user_metadata?.name ?? u.email?.split("@")[0] ?? "User"),
          });
        } else {
          setUser(null);
        }
      })();
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [hydrate, setUser]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      localStorage.setItem("scopeguard.theme", next);
      document.documentElement.classList.toggle("dark", next === "dark");
      return next;
    });
  }, []);

  const toast = useCallback((message: string, kind: ToastKind = "info") => {
    const id = generateId("toast");
    setToasts((prev) => [...prev, { id, kind, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismiss = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <ToastContext.Provider value={{ toast }}>
        {children}
        <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
          <AnimatePresence>
            {toasts.map((t) => {
              const Icon = toastIcon[t.kind];
              const color =
                t.kind === "success"
                  ? "text-scope-in"
                  : t.kind === "error"
                    ? "text-scope-out"
                    : "text-brand-secondary";
              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 20, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, x: 40 }}
                  className="pointer-events-auto flex items-start gap-3 rounded-xl border border-black/10 bg-brand-card px-4 py-3 shadow-premium dark:border-white/10 dark:bg-[#111f1a]"
                >
                  <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} />
                  <p className="flex-1 text-sm text-brand-text dark:text-[#e7ece9]">{t.message}</p>
                  <button
                    onClick={() => dismiss(t.id)}
                    className="text-brand-muted hover:text-brand-text"
                    aria-label="Dismiss notification"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </ToastContext.Provider>
    </ThemeContext.Provider>
  );
}
