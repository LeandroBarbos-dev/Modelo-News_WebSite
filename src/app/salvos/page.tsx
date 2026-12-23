import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import SavedArticlesClient from "@/components/SavedArticlesClient";
import { getPublicConfig, isArticleLive, readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function SavedPage() {
  const db = readDb();
  const config = getPublicConfig(db.config);
  const published = db.articles.filter(isArticleLive);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader config={config} categories={db.categories} />

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 focus:outline-none"
      >
        <div className="mb-8 pb-4 border-b border-stone-200 dark:border-stone-800">
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            Salvos para Ler Depois
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-1">
            Suas reportagens guardadas neste navegador.
          </p>
        </div>

        <SavedArticlesClient
          articles={published}
          categories={db.categories}
          accentColor={config.accentColor}
        />
      </main>

      <SiteFooter config={config} categories={db.categories} />
    </div>
  );
}
