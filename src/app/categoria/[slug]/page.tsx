import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/ArticleCard";
import { Pagination } from "@/components/Pagination";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicConfig, isArticleLive, readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 9;

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page } = await searchParams;
  const db = readDb();
  const config = getPublicConfig(db.config);
  const category = db.categories.find((c) => c.slug === slug);

  if (!category) {
    notFound();
  }

  const allArticles = db.articles
    .filter((a) => isArticleLive(a) && a.categoryId === category.id)
    .sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

  const totalPages = Math.max(1, Math.ceil(allArticles.length / PAGE_SIZE));
  const currentPage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const articles = allArticles.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        config={config}
        categories={db.categories}
        activeCategory={category.slug}
      />

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-10 focus:outline-none"
      >
        <div className="mb-8 pb-4 border-b border-stone-200 dark:border-stone-800 flex items-center justify-between">
          <div>
            <span
              className="inline-block text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white mb-2"
              style={{ backgroundColor: category.color }}
            >
              Editoria
            </span>
            <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
              {category.name}
            </h1>
          </div>
          <span className="text-sm text-stone-500 dark:text-stone-400">
            {allArticles.length}{" "}
            {allArticles.length === 1 ? "notícia" : "notícias"}
          </span>
        </div>

        {articles.length === 0 ? (
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-10 text-center">
            <p className="text-stone-600 dark:text-stone-400">
              Ainda não há notícias publicadas nesta editoria.
            </p>
            <Link
              href="/"
              className="inline-block mt-4 text-sm font-semibold underline"
              style={{ color: config.accentColor }}
            >
              Voltar para a capa
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {articles.map((art) => (
                <ArticleCard
                  key={art.id}
                  article={art}
                  category={category}
                  variant="grid"
                />
              ))}
            </div>
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              basePath={`/categoria/${category.slug}`}
              accentColor={config.accentColor}
            />
          </>
        )}
      </main>

      <SiteFooter config={config} categories={db.categories} />
    </div>
  );
}
