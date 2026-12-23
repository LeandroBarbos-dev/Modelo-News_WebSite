import Link from "next/link";
import { Megaphone } from "lucide-react";

interface AdBannerProps {
  variant: "leaderboard" | "sidebar" | "in-article";
  accentColor?: string;
}

export function AdBanner({ variant, accentColor = "#b91c1c" }: AdBannerProps) {
  if (variant === "sidebar") {
    return (
      <div className="bg-stone-100 dark:bg-stone-900 border border-dashed border-stone-300 dark:border-stone-700 rounded-2xl p-5 text-center space-y-3">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-stone-600 dark:text-stone-300">
          <span>Publicidade • Simulação</span>
          <span>300×250</span>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-stone-900 to-stone-800 dark:from-stone-800 dark:to-stone-950 text-white p-5 space-y-2.5">
          <span
            className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{ backgroundColor: accentColor }}
          >
            Patrocinador Local
          </span>
          <p className="font-serif-editorial text-lg font-bold leading-snug">
            Sua Marca Aqui na Barra Lateral
          </p>
          <p className="text-xs text-stone-300 leading-relaxed">
            Espaço ideal para Google AdSense ou anúncio direto de empresas da região.
          </p>
          <Link
            href="/contato"
            className="inline-flex items-center gap-1.5 mt-1 px-3.5 py-1.5 rounded-lg bg-white text-stone-900 text-xs font-bold hover:opacity-90"
          >
            <Megaphone className="w-3.5 h-3.5" />
            Anuncie Aqui
          </Link>
        </div>
      </div>
    );
  }

  if (variant === "in-article") {
    return (
      <div className="my-8 bg-stone-100 dark:bg-stone-900 border border-dashed border-stone-300 dark:border-stone-700 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-2">
          <span>Publicidade • Simulação no Meio da Leitura</span>
          <span>Banner Nativo</span>
        </div>
        <div className="rounded-xl bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              Conteúdo Patrocinado • Exemplo
            </span>
            <p className="font-serif-editorial text-lg font-bold text-stone-900 dark:text-stone-100">
              Alcance leitores engajados durante a leitura da matéria
            </p>
            <p className="text-xs text-stone-600 dark:text-stone-400">
              Este bloco tem a maior taxa de cliques (CTR) para AdSense e parceiros.
            </p>
          </div>
          <Link
            href="/contato"
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white hover:opacity-90"
            style={{ backgroundColor: accentColor }}
          >
            Saiba como anunciar
          </Link>
        </div>
      </div>
    );
  }

  /* Leaderboard */
  return (
    <div className="bg-stone-100 dark:bg-stone-900 border border-dashed border-stone-300 dark:border-stone-700 rounded-2xl p-3 sm:p-4">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-stone-600 dark:text-stone-300 mb-2 px-1">
        <span>Publicidade • Simulação de Banner Principal</span>
        <span>728×90 / Responsivo</span>
      </div>
      <div className="rounded-xl bg-gradient-to-r from-stone-900 via-stone-800 to-stone-900 text-white px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-stone-400 font-semibold">
            Espaço Premium na Capa
          </p>
          <p className="font-serif-editorial text-base sm:text-xl font-bold">
            Divulgue sua empresa para milhares de leitores todos os dias
          </p>
        </div>
        <Link
          href="/contato"
          className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white hover:opacity-90"
          style={{ backgroundColor: accentColor }}
        >
          <Megaphone className="w-3.5 h-3.5" />
          Quero Anunciar
        </Link>
      </div>
    </div>
  );
}
