"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="btn-focus grid h-9 w-9 place-items-center rounded-xl border border-black/10 text-brand-text transition hover:bg-black/5 dark:border-white/10 dark:text-[#e7ece9] dark:hover:bg-white/5"
    >
      {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}
