"use client";

import { useTheme } from "@/app/providers";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-border dark:border-border-dark text-muted hover:text-ink dark:hover:text-ink-dark hover:bg-black/[0.03] dark:hover:bg-white/[0.06] transition-colors duration-150 focus-ring"
    >
      {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </button>
  );
}
