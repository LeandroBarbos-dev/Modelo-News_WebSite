import Link from "next/link";
import { ArrowRight, Flame, TrendingUp } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { ArticleCard } from "@/components/ArticleCard";
import { NewsletterBox } from "@/components/NewsletterBox";
import { Pagination } from "@/components/Pagination";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicConfig, isArticleLive, readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 6;

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { page } = await searchParams;
  const db = readDb();
  const config = getPublicConfig(db.config);
  const catMap = new Map(db.categories.map((c) => [c.id, c]));

  const published = db.articles
    .filter(isArticleLive)
    .sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

  const heroArticle =
    published.find((a) => a.placement === "hero") || published[0];

  const featuredArticles = published
    .filter((a) => a.id !== heroArticle?.id && a.placement === "featured")
    .slice(0, config.maxFeaturedCount);

  const usedIds = new Set([
    ...(heroArticle ? [heroArticle.id] : []),
    ...featuredArticles.map((a) => a.id),
  ]);

  const allLatest = published.filter((a) => !usedIds.has(a.id));
  const totalPages = Math.max(1, Math.ceil(allLatest.length / PAGE_SIZE));
  const currentPage = Math.min(totalPages, Math.max(1, Number(page) || 1));
  const latestArticles = allLatest.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );
  const mostRead = [...published].sort((a, b) => b.views - a.views).slice(0, 5);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader config={config} categories={db.categories} />

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-12 focus:outline-none"
      >
        {published.length === 0 ? (
          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-12 text-center">
            <h1 className="font-serif-editorial text-2xl font-bold text-stone-900 dark:text-stone-100">
              Nenhuma notícia publicada ainda
            </h1>
            <p className="text-stone-600 dark:text-stone-300 mt-2">
              Acesse o{" "}
              <Link href="/admin" className="font-semibold underline">
                Painel do Dono
              </Link>{" "}
              para publicar sua primeira reportagem.
            </p>
          </div>
        ) : (
          <>
            {/* HERO */}
            {heroArticle && (
              <section aria-label="Manchete principal">
                <ArticleCard
                  article={heroArticle}
                  category={catMap.get(heroArticle.categoryId)}
                  variant="hero"
                />
              </section>
            )}

            {config.showAdsSimulation && (
              <AdBanner variant="leaderboard" accentColor={config.accentColor} />
            )}

            {/* FEATURED / DESTAQUES */}
            {featuredArticles.length > 0 && (
              <section aria-label={config.featuredSectionTitle}>
                <div className="flex items-center justify-between mb-5 border-b border-stone-200 dark:border-stone-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Flame className="w-5 h-5" style={{ color: config.accentColor }} />
                    <h2 className="font-serif-editorial text-2xl font-bold text-stone-900 dark:text-stone-100">
                      {config.featuredSectionTitle}
                    </h2>
                  </div>
                </div>

                {config.homeLayout === "grid" ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {featuredArticles.map((art) => (
                      <ArticleCard
                        key={art.id}
                        article={art}
                        category={catMap.get(art.categoryId)}
                        variant="featured"
                      />
                    ))}
                  </div>
                ) : config.homeLayout === "magazine" ? (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-6">
                      <ArticleCard
                        article={featuredArticles[0]}
                        category={catMap.get(featuredArticles[0].categoryId)}
                        variant="featured"
                      />
                    </div>
                    <div className="lg:col-span-6 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-5 divide-y divide-stone-200 dark:divide-stone-800">
                      {featuredArticles.slice(1).map((art) => (
                        <ArticleCard
                          key={art.id}
                          article={art}
                          category={catMap.get(art.categoryId)}
                          variant="compact"
                        />
                      ))}
                    </div>
                  </div>
                ) : (
                  /* Editorial default: 3-col cards */
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {featuredArticles.map((art) => (
                      <ArticleCard
                        key={art.id}
                        article={art}
                        category={catMap.get(art.categoryId)}
                        variant="featured"
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* LATEST + SIDEBAR */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-8">
                <div className="flex items-center justify-between mb-5 border-b border-stone-200 dark:border-stone-800 pb-3">
                  <h2 className="font-serif-editorial text-2xl font-bold text-stone-900 dark:text-stone-100">
                    {config.latestSectionTitle}
                  </h2>
                  <Link
                    href="/buscar"
                    className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                    style={{ color: config.accentColor }}
                  >
                    Ver tudo <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {latestArticles.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      {latestArticles.map((art) => (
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
                      basePath="/"
                      accentColor={config.accentColor}
                    />
                  </>
                ) : (
                  <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl p-6 text-sm text-stone-600 dark:text-stone-300">
                    Todas as notícias publicadas estão em destaque no topo da capa.
                  </div>
                )}
              </div>

              {/* SIDEBAR: Mais Lidas + Newsletter + Editorias */}
              <aside className="lg:col-span-4 space-y-8">
                <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-stone-100 dark:border-stone-800">
                    <TrendingUp
                      className="w-4 h-4"
                      style={{ color: config.accentColor }}
                    />
                    <h3 className="font-serif-editorial text-lg font-bold text-stone-900 dark:text-stone-100">
                      Mais Lidas
                    </h3>
                  </div>
                  <ol className="space-y-4">
                    {mostRead.map((art, idx) => (
                      <li key={art.id} className="flex items-start gap-3 group">
                        <span
                          className="font-serif-editorial text-2xl font-bold leading-none mt-0.5 w-6 shrink-0"
                          style={{ color: config.accentColor }}
                        >
                          {idx + 1}
                        </span>
                        <Link
                          href={`/noticia/${art.slug}`}
                          className="text-sm font-semibold text-stone-800 dark:text-stone-200 leading-snug group-hover:underline"
                        >
                          {art.title}
                        </Link>
                      </li>
                    ))}
                  </ol>
                </div>

                <NewsletterBox accentColor={config.accentColor} />

                {config.showAdsSimulation && (
                  <AdBanner variant="sidebar" accentColor={config.accentColor} />
                )}

                <div className="bg-stone-900 text-white rounded-2xl p-6">
                  <h3 className="font-serif-editorial text-lg font-bold">
                    Navegue por Editoria
                  </h3>
                  <p className="text-xs text-stone-400 mt-1 mb-4">
                    Escolha um tema para acompanhar todas as reportagens.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {db.categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/categoria/${cat.slug}`}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold bg-stone-800 hover:bg-stone-700 transition-colors"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              </aside>
            </section>
          </>
        )}
      </main>

      <SiteFooter config={config} categories={db.categories} />
    </div>
  );
}
