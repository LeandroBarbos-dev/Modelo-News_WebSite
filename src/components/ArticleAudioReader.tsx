"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";

interface ArticleAudioReaderProps {
  title: string;
  subtitle?: string;
  authorName: string;
  categoryName?: string;
  content: string;
  accentColor: string;
}

function cleanMarkdownToChunks(
  title: string,
  subtitle: string | undefined,
  authorName: string,
  categoryName: string | undefined,
  content: string
): string[] {
  const intro = [
    categoryName ? `Editoria: ${categoryName}.` : "",
    `${title}.`,
    subtitle ? `${subtitle}.` : "",
    `Por ${authorName}.`,
  ]
    .filter(Boolean)
    .join(" ");

  const bodyLines = content
    .split(/\r?\n/)
    .map((raw) => {
      const line = raw.trim();
      if (!line) return "";
      const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(line);
      if (imgMatch) {
        return imgMatch[1] ? `Descrição da imagem: ${imgMatch[1]}.` : "";
      }
      return line
        .replace(/^#{1,6}\s+/, "")
        .replace(/^>\s+/, "")
        .replace(/^[-*]\s+/, "")
        .replace(/^\d+\.\s+/, "")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1");
    })
    .filter(Boolean);

  const fullPieces = [intro, ...bodyLines];
  const chunks: string[] = [];

  for (const piece of fullPieces) {
    if (piece.length <= 200) {
      chunks.push(piece);
      continue;
    }
    // Split long paragraphs by sentence endings to avoid Chrome/Android speech cutoffs
    const sentences = piece.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [piece];
    let buffer = "";
    for (const s of sentences) {
      const trimmed = s.trim();
      if (!trimmed) continue;
      if ((buffer + " " + trimmed).length > 200 && buffer) {
        chunks.push(buffer.trim());
        buffer = trimmed;
      } else {
        buffer = buffer ? `${buffer} ${trimmed}` : trimmed;
      }
    }
    if (buffer.trim()) chunks.push(buffer.trim());
  }

  return chunks;
}

export function ArticleAudioReader({
  title,
  subtitle,
  authorName,
  categoryName,
  content,
  accentColor,
}: ArticleAudioReaderProps) {
  const [supported, setSupported] = useState(true);
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");
  const [rate, setRate] = useState(1);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState("");

  const activeRunId = useRef(0);
  const rateRef = useRef(rate);
  const voiceRef = useRef(selectedVoiceURI);

  rateRef.current = rate;
  voiceRef.current = selectedVoiceURI;

  const chunks = useMemo(
    () =>
      cleanMarkdownToChunks(
        title,
        subtitle,
        authorName,
        categoryName,
        content
      ),
    [title, subtitle, authorName, categoryName, content]
  );

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSupported(false);
      return;
    }

    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const ptVoices = all.filter((v) =>
        v.lang.toLowerCase().startsWith("pt")
      );
      const list = ptVoices.length > 0 ? ptVoices : all;
      // Rank natural/neural/Google voices above robotic offline SAPI5 voices (e.g. Microsoft Maria/Daniel)
      const scoreVoice = (v: SpeechSynthesisVoice) => {
        const n = v.name.toLowerCase();
        let score = 0;
        if (v.lang.toLowerCase() === "pt-br") score += 10;
        if (n.includes("natural") || n.includes("neural")) score += 50;
        if (n.includes("online")) score += 30;
        if (n.includes("google")) score += 25;
        if (n.includes("francisca") || n.includes("antonio") || n.includes("thalita")) score += 20;
        if (n.includes("maria") || n.includes("daniel") || n.includes("espeak")) score -= 20;
        return score;
      };
      const sorted = [...list].sort((a, b) => scoreVoice(b) - scoreVoice(a));
      setVoices(sorted);
      if (sorted.length > 0 && !voiceRef.current) {
        setSelectedVoiceURI(sorted[0].voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      activeRunId.current += 1;
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  function speakFrom(index: number, runId: number) {
    if (runId !== activeRunId.current) return;
    if (index >= chunks.length) {
      setStatus("idle");
      setCurrentIndex(0);
      return;
    }

    setCurrentIndex(index);
    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    utterance.lang = "pt-BR";
    utterance.rate = rateRef.current;

    const chosen = voices.find((v) => v.voiceURI === voiceRef.current);
    if (chosen) utterance.voice = chosen;

    utterance.onend = () => {
      if (runId === activeRunId.current) {
        speakFrom(index + 1, runId);
      }
    };
    utterance.onerror = () => {
      if (runId === activeRunId.current) {
        setStatus("idle");
      }
    };

    window.speechSynthesis.speak(utterance);
  }

  function handlePlayOrResume() {
    if (!supported) return;
    if (status === "paused") {
      window.speechSynthesis.resume();
      setStatus("playing");
      return;
    }
    window.speechSynthesis.cancel();
    const runId = ++activeRunId.current;
    setStatus("playing");
    speakFrom(currentIndex, runId);
  }

  function handlePause() {
    if (!supported || status !== "playing") return;
    window.speechSynthesis.pause();
    setStatus("paused");
  }

  function handleStop() {
    if (!supported) return;
    activeRunId.current += 1;
    window.speechSynthesis.cancel();
    setStatus("idle");
    setCurrentIndex(0);
  }

  function handleRateChange(nextRate: number) {
    setRate(nextRate);
    rateRef.current = nextRate;
    if (status === "playing") {
      window.speechSynthesis.cancel();
      const runId = ++activeRunId.current;
      speakFrom(currentIndex, runId);
    }
  }

  if (!supported) {
    return null;
  }

  const progress =
    status === "idle"
      ? 0
      : Math.min(100, Math.round(((currentIndex + 1) / chunks.length) * 100));

  return (
    <section
      aria-label="Leitor em voz alta da notícia"
      className="mb-6 bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0"
            style={{ backgroundColor: accentColor }}
          >
            <Volume2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-stone-900 dark:text-stone-100">
              Ouvir esta notícia
            </p>
            <p className="text-xs text-stone-500 dark:text-stone-400">
              {status === "playing"
                ? `Lendo trecho ${currentIndex + 1} de ${chunks.length}`
                : status === "paused"
                ? `Pausado no trecho ${currentIndex + 1} de ${chunks.length}`
                : "Leitura em voz alta para acessibilidade"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {status === "playing" ? (
            <button
              type="button"
              onClick={handlePause}
              aria-label="Pausar leitura"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: accentColor }}
            >
              <Pause className="w-3.5 h-3.5" />
              Pausar
            </button>
          ) : (
            <button
              type="button"
              onClick={handlePlayOrResume}
              aria-label={
                status === "paused"
                  ? "Retomar leitura em voz alta"
                  : "Iniciar leitura em voz alta"
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white"
              style={{ backgroundColor: accentColor }}
            >
              <Play className="w-3.5 h-3.5" />
              {status === "paused" ? "Continuar" : "Ouvir"}
            </button>
          )}

          {status !== "idle" && (
            <button
              type="button"
              onClick={handleStop}
              aria-label="Parar leitura"
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs font-semibold text-stone-700 dark:text-stone-200"
            >
              <Square className="w-3.5 h-3.5" />
              Parar
            </button>
          )}

          <select
            aria-label="Velocidade da leitura"
            value={rate}
            onChange={(e) => handleRateChange(Number(e.target.value))}
            className="px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs font-semibold text-stone-700 dark:text-stone-200"
          >
            <option value={0.85}>0.85x</option>
            <option value={1}>1.0x</option>
            <option value={1.25}>1.25x</option>
            <option value={1.5}>1.5x</option>
          </select>

          {voices.length > 1 && (
            <select
              aria-label="Selecionar voz"
              value={selectedVoiceURI}
              onChange={(e) => setSelectedVoiceURI(e.target.value)}
              className="max-w-[160px] px-2.5 py-2 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800 text-xs text-stone-700 dark:text-stone-200"
            >
              {voices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {status !== "idle" && (
        <div
          className="mt-3 h-1.5 rounded-full bg-stone-200 dark:bg-stone-800 overflow-hidden"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full transition-all duration-300"
            style={{ width: `${progress}%`, backgroundColor: accentColor }}
          />
        </div>
      )}
    </section>
  );
}
