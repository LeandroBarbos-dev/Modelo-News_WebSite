"use client";

import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type ThemeMode = "system" | "light" | "dark";

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const shouldDark = mode === "dark" || (mode === "system" && prefersDark);
  root.classList.toggle("dark", shouldDark);
}

export function ThemeToggle() {
  const [mode, setMode] = useState<ThemeMode>("system");

  useEffect(() => {
    const saved = (localStorage.getItem("news-theme") as ThemeMode) || "system";
    setMode(saved);
    applyTheme(saved);

    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => {
      const current =
        (localStorage.getItem("news-theme") as ThemeMode) || "system";
      if (current === "system") applyTheme("system");
    };
    mq.addEventListener("change", listener);
    return () => mq.removeEventListener("change", listener);
  }, []);

  function cycleMode() {
    const order: ThemeMode[] = ["system", "light", "dark"];
    const next = order[(order.indexOf(mode) + 1) % order.length];
    setMode(next);
    localStorage.setItem("news-theme", next);
    applyTheme(next);
  }

  const label =
    mode === "system"
      ? "Tema: Auto"
      : mode === "light"
      ? "Tema: Claro"
      : "Tema: Escuro";

  return (
    <button
      type="button"
      onClick={cycleMode}
      aria-label={label}
      title="Alternar tema (Automático do navegador / Claro / Escuro)"
      className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 py-1.5 rounded-full border border-stone-300 dark:border-stone-600 bg-stone-50 dark:bg-stone-800 text-stone-800 dark:text-stone-100 text-xs font-medium hover:bg-stone-100 dark:hover:bg-stone-700 transition-colors"
    >
      {mode === "system" ? (
        <Monitor className="w-4 h-4" aria-hidden="true" />
      ) : mode === "light" ? (
        <Sun className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Moon className="w-4 h-4" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
