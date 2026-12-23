"use client";

import { useState } from "react";
import { Bell, CheckCircle2 } from "lucide-react";

export function NewsletterBox({ accentColor }: { accentColor: string }) {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/subscribers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ type: "err", text: data.error || "Erro ao inscrever." });
      } else {
        setFeedback({
          type: "ok",
          text: data.message || "Inscrição confirmada!",
        });
        setEmail("");
        setName("");
      }
    } catch {
      setFeedback({ type: "err", text: "Erro de conexão." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-2">
        <Bell className="w-4 h-4" style={{ color: accentColor }} />
        <h3 className="font-serif-editorial text-lg font-bold text-stone-900 dark:text-stone-100">
          Receba Notificações
        </h3>
      </div>
      <p className="text-xs text-stone-600 dark:text-stone-400 mb-4 leading-relaxed">
        Assine gratuitamente para receber os destaques do dia e alertas de última hora no seu e-mail.
      </p>

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome (opcional)"
          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          required
          className="w-full px-3 py-2 rounded-lg border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-xs text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          style={{ backgroundColor: accentColor }}
        >
          {loading ? "Inscrevendo..." : "Assinar Notificações"}
        </button>
      </form>

      {feedback && (
        <div
          className={`mt-3 text-xs flex items-start gap-1.5 ${
            feedback.type === "ok"
              ? "text-emerald-700 dark:text-emerald-400"
              : "text-red-600 dark:text-red-400"
          }`}
        >
          {feedback.type === "ok" && (
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}
