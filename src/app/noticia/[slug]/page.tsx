import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Calendar, Clock, Eye, User } from "lucide-react";
import { AdBanner } from "@/components/AdBanner";
import { ArticleAudioReader } from "@/components/ArticleAudioReader";
import { ArticleCard } from "@/components/ArticleCard";
import { ArticleEngagement } from "@/components/ArticleEngagement";
import { ShareButtons } from "@/components/ShareButtons";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { ViewTracker } from "@/components/ViewTracker";
import { ArticleContent } from "@/lib/markdown";
import { getPublicConfig, isArticleLive, readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = readDb();
  const config = getPublicConfig(db.config);
  const idx = db.articles.findIndex((a) => a.slug === slug || a.id === slug);

  if (idx === -1 || !isArticleLive(db.articles[idx])) {
    notFound();
  }

  const article = db.articles[idx];
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  const category = catMap.get(article.categoryId);
  const articleComments = db.comments
    .filter((c) => c.articleId === article.id && c.status === "approved")
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  const nextReads = db.articles
    .filter((a) => a.id !== article.id && isArticleLive(a))
    .sort((a, b) => {
      const aSame = a.categoryId === article.categoryId ? 1 : 0;
      const bSame = b.categoryId === article.categoryId ? 1 : 0;
      if (aSame !== bSame) return bSame - aSame;
      return b.views - a.views;
    });

  const upNext = nextReads[0];
  const moreToRead = nextReads.slice(1, 4);

  const formattedDate = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(article.publishedAt));

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader
        config={config}
        categories={db.categories}
        activeCategory={category?.slug}
      />

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 focus:outline-none"
      >
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 dark:text-stone-300 hover:text-stone-900 dark:hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Voltar para a capa
        </Link>

        <article>
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {category && (
                <Link
                  href={`/categoria/${category.slug}`}
                  className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full text-white"
                  style={{ backgroundColor: category.color }}
                >
                  {category.name}
                </Link>
              )}
              {article.breaking && (
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-red-600 text-white">
                  Urgente
                </span>
              )}
            </div>

            <h1 className="font-serif-editorial text-2xl sm:text-4xl lg:text-5xl font-bold text-stone-950 dark:text-stone-50 leading-[1.15] break-words">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="mt-4 text-lg sm:text-xl text-stone-600 dark:text-stone-400 leading-relaxed">
                {article.subtitle}
              </p>
            )}

            <div className="mt-6 pt-5 border-t border-b border-stone-200 dark:border-stone-800 py-4 flex flex-wrap items-center justify-between gap-4 text-xs sm:text-sm text-stone-600 dark:text-stone-400">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-stone-200 dark:bg-stone-800 flex items-center justify-center text-stone-600 dark:text-stone-300">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-semibold text-stone-900 dark:text-stone-100">
                    {article.authorName}
                  </p>
                  {article.authorRole && (
                    <p className="text-xs text-stone-500 dark:text-stone-400">
                      {article.authorRole}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-stone-500">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formattedDate}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {article.readingTimeMinutes} min de leitura
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5" />
                  {article.views} leituras
                </span>
              </div>
            </div>

            <div className="mt-4">
              <ShareButtons
                title={article.title}
                accentColor={config.accentColor}
              />
            </div>
          </header>
          <ViewTracker articleId={article.id} />

          {article.coverImage && (
            <figure className="mb-8">
              <div className="rounded-2xl overflow-hidden bg-stone-100 border border-stone-200">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full max-h-[520px] object-cover"
                />
              </div>
              {article.coverCaption && (
                <figcaption className="mt-2.5 text-xs text-stone-500 italic">
                  {article.coverCaption}
                </figcaption>
              )}
            </figure>
          )}

          <ArticleAudioReader
            title={article.title}
            subtitle={article.subtitle}
            authorName={article.authorName}
            categoryName={category?.name}
            content={article.content}
            accentColor={config.accentColor}
          />

          <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-5 sm:p-10 shadow-sm break-words overflow-hidden">
            <ArticleContent content={article.content} />
          </div>

          {config.showAdsSimulation && (
            <AdBanner variant="in-article" accentColor={config.accentColor} />
          )}

          {upNext && (
            <section
              aria-label="Próxima leitura"
              className="mt-8 bg-stone-900 dark:bg-stone-900 text-white rounded-2xl p-5 sm:p-6 border border-stone-800"
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white"
                  style={{ backgroundColor: config.accentColor }}
                >
                  Continue lendo
                </span>
                <span className="text-xs text-stone-400">
                  {upNext.readingTimeMinutes} min de leitura
                </span>
              </div>
              <Link
                href={`/noticia/${upNext.slug}`}
                className="group flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                <img
                  src={upNext.coverImage}
                  alt={upNext.title}
                  className="w-full sm:w-36 h-36 sm:h-24 rounded-xl object-cover shrink-0 bg-stone-800"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                    {catMap.get(upNext.categoryId)?.name}
                  </p>
                  <h3 className="font-serif-editorial text-lg sm:text-xl font-bold leading-snug mt-0.5 group-hover:underline">
                    {upNext.title}
                  </h3>
                  {upNext.subtitle && (
                    <p className="text-xs text-stone-300 mt-1 line-clamp-2">
                      {upNext.subtitle}
                    </p>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold shrink-0 text-white group-hover:translate-x-1 transition-transform">
                  Ler agora <ArrowRight className="w-4 h-4" />
                </span>
              </Link>
            </section>
          )}

          <ArticleEngagement
            articleId={article.id}
            initialLikes={article.likes ?? 0}
            initialComments={articleComments}
            accentColor={config.accentColor}
          />
        </article>

        {moreToRead.length > 0 && (
          <section className="mt-14 pt-8 border-t border-stone-200 dark:border-stone-800">
            <div className="flex items-center justify-between gap-4 mb-6">
              <h2 className="font-serif-editorial text-2xl font-bold text-stone-900 dark:text-stone-100">
                Mais notícias para você
              </h2>
              <Link
                href="/buscar"
                className="inline-flex items-center gap-1 text-xs font-semibold hover:underline shrink-0"
                style={{ color: config.accentColor }}
              >
                Ver todas <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {moreToRead.map((art) => (
                <ArticleCard
                  key={art.id}
                  article={art}
                  category={catMap.get(art.categoryId)}
                  variant="grid"
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter config={config} categories={db.categories} />
    </div>
  );
}
