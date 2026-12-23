import { Search } from "lucide-react";
import { ArticleCard } from "@/components/ArticleCard";
import { Pagination } from "@/components/Pagination";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicConfig, isArticleLive, readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 9;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page } = await searchParams;
  const query = q.trim().toLowerCase();
  const db = readDb();
  const config = getPublicConfig(db.config);
  const catMap = new Map(db.categories.map((c) => [c.id, c]));

  const allResults = db.articles
    .filter(isArticleLive)
    .filter((a) => {
      if (!query) return true;
      return (
        a.title.toLowerCase().includes(query) ||
        a.subtitle.toLowerCase().includes(query) ||
        a.content.toLowerCase().includes(query) ||
        a.authorName.toLowerCase().includes(query)
      );
    })
    .sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

  const totalPages = Math.max(1, Math.ceil(allResults.length / PAGE_SIZE));
  const currentPage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const results = allResults.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        config={config}
        categories={db.categories}
        searchQuery={q}
      />

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 focus:outline-none"
      >
        <div className="max-w-2xl mb-10">
          <h1 className="font-serif-editorial text-3xl font-bold text-stone-900 dark:text-stone-100 mb-4">
            Buscar no portal
          </h1>
          <form action="/buscar" method="GET" className="relative">
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Digite título, assunto ou autor..."
              className="w-full pl-11 pr-28 py-3 rounded-xl border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
            <Search className="w-5 h-5 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <button
              type="submit"
              className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-lg text-sm font-semibold text-white"
              style={{ backgroundColor: config.accentColor }}
            >
              Buscar
            </button>
          </form>
          <p className="text-sm text-stone-500 mt-3">
            {query
              ? `${allResults.length} resultado(s) para "${q}"`
              : `Mostrando todas as ${allResults.length} notícias publicadas`}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((art) => (
            <ArticleCard
              key={art.id}
              article={art}
              category={catMap.get(art.categoryId)}
              variant="grid"
            />
          ))}
        </div>

        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          basePath="/buscar"
          extraQuery={q ? { q } : {}}
          accentColor={config.accentColor}
        />
      </main>

      <SiteFooter config={config} categories={db.categories} />
    </div>
  );
}
