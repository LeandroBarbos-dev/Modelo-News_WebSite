"use client";

import { useState } from "react";
import { CheckCircle2, Megaphone, Newspaper, Send } from "lucide-react";
import { ContactType } from "@/types/news";

export function ContactFormClient({ accentColor }: { accentColor: string }) {
  const [type, setType] = useState<ContactType>("pauta");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name, email, subject, message }),
      });
      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Erro ao enviar mensagem.");
        return;
      }
      setSent(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      setError("Erro de conexão.");
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-8 text-center">
        <CheckCircle2 className="w-10 h-10 mx-auto text-emerald-600 mb-3" />
        <h2 className="font-serif-editorial text-2xl font-bold text-stone-900 dark:text-stone-100">
          Mensagem recebida pela redação!
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400 mt-2">
          Nossa equipe analisará sua solicitação e responderá por e-mail em breve.
        </p>
        <button
          type="button"
          onClick={() => setSent(false)}
          className="mt-6 px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ backgroundColor: accentColor }}
        >
          Enviar outra mensagem
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-8 space-y-5"
    >
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 dark:text-stone-400 mb-2">
          Motivo do Contato
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {(
            [
              {
                key: "pauta",
                label: "Enviar Notícia / Pauta",
                icon: Newspaper,
              },
              {
                key: "divulgacao",
                label: "Pedido de Divulgação",
                icon: Megaphone,
              },
              {
                key: "contato",
                label: "Contato Geral",
                icon: Send,
              },
            ] as const
          ).map((opt) => {
            const Icon = opt.icon;
            const active = type === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => setType(opt.key)}
                className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-semibold transition-colors ${
                  active
                    ? "text-white border-transparent"
                    : "bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200"
                }`}
                style={active ? { backgroundColor: accentColor } : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1">
            Seu Nome *
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1">
            Seu E-mail *
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1">
          Assunto *
        </label>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder={
            type === "pauta"
              ? "Ex: Sugestão de reportagem sobre..."
              : type === "divulgacao"
              ? "Ex: Orçamento de banner / publipost"
              : "Ex: Dúvida ou sugestão"
          }
          required
          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1">
          Mensagem / Detalhes *
        </label>
        <textarea
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100"
        />
      </div>

      {error && <p className="text-xs text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
        style={{ backgroundColor: accentColor }}
      >
        <Send className="w-4 h-4" />
        {loading ? "Enviando..." : "Enviar para a Redação"}
      </button>
    </form>
  );
}
