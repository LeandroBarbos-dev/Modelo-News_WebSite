"use client";

import { useEffect, useRef, useState } from "react";
import { Accessibility, RotateCcw, X } from "lucide-react";

type FontScale = "normal" | "lg" | "xl";

interface A11yPrefs {
  fontScale: FontScale;
  highContrast: boolean;
  readableSpacing: boolean;
  reduceMotion: boolean;
}

const DEFAULT_PREFS: A11yPrefs = {
  fontScale: "normal",
  highContrast: false,
  readableSpacing: false,
  reduceMotion: false,
};

function applyPrefs(prefs: A11yPrefs) {
  const root = document.documentElement;
  root.classList.toggle("a11y-font-lg", prefs.fontScale === "lg");
  root.classList.toggle("a11y-font-xl", prefs.fontScale === "xl");
  root.classList.toggle("a11y-contrast", prefs.highContrast);
  root.classList.toggle("a11y-spacing", prefs.readableSpacing);
  root.classList.toggle("a11y-reduce-motion", prefs.reduceMotion);
}

export function AccessibilityMenu() {
  const [open, setOpen] = useState(false);
  const [prefs, setPrefs] = useState<A11yPrefs>(DEFAULT_PREFS);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("news-a11y") || "{}"
      ) as Partial<A11yPrefs>;
      const merged = { ...DEFAULT_PREFS, ...saved };
      setPrefs(merged);
      applyPrefs(merged);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onMouseDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, [open]);

  function updatePrefs(next: A11yPrefs) {
    setPrefs(next);
    applyPrefs(next);
    try {
      localStorage.setItem("news-a11y", JSON.stringify(next));
    } catch {
      // ignore
    }
  }

  const hasActive =
    prefs.fontScale !== "normal" ||
    prefs.highContrast ||
    prefs.readableSpacing ||
    prefs.reduceMotion;

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls="painel-acessibilidade"
        aria-label="Abrir opções de acessibilidade"
        title="Acessibilidade: aumentar texto, alto contraste e espaçamento"
        className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-2.5 sm:px-3 py-1.5 rounded-full border-2 text-xs font-bold transition-colors ${
          hasActive
            ? "border-stone-900 dark:border-stone-100 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900"
            : "border-stone-400 dark:border-stone-500 bg-white dark:bg-stone-800 text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-stone-700"
        }`}
      >
        <Accessibility className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">Acessibilidade</span>
      </button>

      {open && (
        <div
          id="painel-acessibilidade"
          role="dialog"
          aria-modal="false"
          aria-label="Configurações de acessibilidade"
          className="fixed inset-x-3 top-16 z-50 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-80 bg-white dark:bg-stone-900 border-2 border-stone-300 dark:border-stone-600 rounded-2xl shadow-xl p-4 space-y-4 text-left"
        >
          <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-2.5">
            <div className="flex items-center gap-2">
              <Accessibility
                className="w-5 h-5 text-stone-800 dark:text-stone-100"
                aria-hidden="true"
              />
              <h2 className="font-bold text-sm text-stone-900 dark:text-stone-100">
                Acessibilidade
              </h2>
            </div>
            <button
              ref={closeBtnRef}
              type="button"
              onClick={() => {
                setOpen(false);
                triggerRef.current?.focus();
              }}
              aria-label="Fechar painel de acessibilidade"
              className="p-2 rounded-lg text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div>
            <p className="text-xs font-bold text-stone-700 dark:text-stone-300 mb-2">
              Tamanho do Texto
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { key: "normal", label: "A", desc: "Padrão" },
                  { key: "lg", label: "A+", desc: "Grande" },
                  { key: "xl", label: "A++", desc: "Extra" },
                ] as const
              ).map((opt) => {
                const active = prefs.fontScale === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => updatePrefs({ ...prefs, fontScale: opt.key })}
                    aria-pressed={active}
                    className={`min-h-[40px] py-2 px-2 rounded-xl border text-xs font-bold transition-colors ${
                      active
                        ? "bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-transparent"
                        : "bg-stone-50 dark:bg-stone-800 border-stone-300 dark:border-stone-600 text-stone-800 dark:text-stone-100"
                    }`}
                  >
                    {opt.label}{" "}
                    <span className="font-normal">({opt.desc})</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between gap-3 text-xs font-semibold text-stone-800 dark:text-stone-100 cursor-pointer min-h-[32px]">
              <span>Alto Contraste</span>
              <input
                type="checkbox"
                checked={prefs.highContrast}
                onChange={(e) =>
                  updatePrefs({ ...prefs, highContrast: e.target.checked })
                }
                className="w-5 h-5 rounded border-stone-400"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-xs font-semibold text-stone-800 dark:text-stone-100 cursor-pointer min-h-[32px]">
              <span>Espaçamento de Leitura Ampliado</span>
              <input
                type="checkbox"
                checked={prefs.readableSpacing}
                onChange={(e) =>
                  updatePrefs({ ...prefs, readableSpacing: e.target.checked })
                }
                className="w-5 h-5 rounded border-stone-400"
              />
            </label>

            <label className="flex items-center justify-between gap-3 text-xs font-semibold text-stone-800 dark:text-stone-100 cursor-pointer min-h-[32px]">
              <span>Reduzir Animações</span>
              <input
                type="checkbox"
                checked={prefs.reduceMotion}
                onChange={(e) =>
                  updatePrefs({ ...prefs, reduceMotion: e.target.checked })
                }
                className="w-5 h-5 rounded border-stone-400"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => updatePrefs(DEFAULT_PREFS)}
            className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 py-2 rounded-xl border border-stone-300 dark:border-stone-600 text-xs font-bold text-stone-700 dark:text-stone-200 hover:bg-stone-50 dark:hover:bg-stone-800"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Restaurar padrão
          </button>
        </div>
      )}
    </div>
  );
}
