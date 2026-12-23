import Link from "next/link";
import { Clock } from "lucide-react";
import { Article, Category } from "@/types/news";

interface ArticleCardProps {
  article: Article;
  category?: Category;
  variant?: "hero" | "featured" | "grid" | "compact";
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function ArticleCard({
  article,
  category,
  variant = "grid",
}: ArticleCardProps) {
  const href = `/noticia/${article.slug}`;
  const badgeColor = category?.color || "#b91c1c";

  if (variant === "hero") {
    return (
      <article className="group relative bg-white dark:bg-stone-900 rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-800 shadow-sm hover:shadow-md transition-shadow">
        <Link href={href} className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-stone-100">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
            {article.breaking && (
              <span className="absolute top-4 left-4 px-2.5 py-1 rounded bg-red-600 text-white text-[11px] font-bold uppercase tracking-wider shadow">
                Urgente
              </span>
            )}
          </div>
          <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-center">
            {category && (
              <span
                className="inline-block self-start text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full text-white mb-4"
                style={{ backgroundColor: badgeColor }}
              >
                {category.name}
              </span>
            )}
            <h1 className="font-serif-editorial text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 dark:text-stone-50 leading-tight group-hover:opacity-80 transition-opacity">
              {article.title}
            </h1>
            {article.subtitle && (
              <p className="mt-3 text-stone-600 dark:text-stone-400 text-sm sm:text-base leading-relaxed line-clamp-3">
                {article.subtitle}
              </p>
            )}
            <div className="mt-6 pt-4 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs text-stone-500 dark:text-stone-400">
              <span className="font-semibold text-stone-700 dark:text-stone-300">
                Por {article.authorName}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {article.readingTimeMinutes} min · {formatDate(article.publishedAt)}
              </span>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "compact") {
    return (
      <article className="group py-4 border-b border-stone-200 dark:border-stone-800 last:border-b-0">
        <Link href={href} className="flex gap-4 items-start">
          <div className="w-24 h-20 rounded-lg overflow-hidden bg-stone-100 shrink-0">
            <img
              src={article.coverImage}
              alt={article.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
          <div className="min-w-0 flex-1">
            {category && (
              <span
                className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full text-white mb-1"
                style={{ backgroundColor: badgeColor }}
              >
                {category.name}
              </span>
            )}
            <h3 className="font-serif-editorial text-base font-bold text-stone-900 dark:text-stone-100 leading-snug line-clamp-2 group-hover:opacity-75 transition-opacity">
              {article.title}
            </h3>
            <p className="text-xs text-stone-600 dark:text-stone-300 mt-1.5">
              {formatDate(article.publishedAt)} · {article.readingTimeMinutes} min
            </p>
          </div>
        </Link>
      </article>
    );
  }

  return (
    <article className="group bg-white dark:bg-stone-900 rounded-xl overflow-hidden border border-stone-200 dark:border-stone-800 hover:shadow-md transition-all flex flex-col">
      <Link href={href} className="flex flex-col flex-1">
        <div className="relative aspect-[16/9] overflow-hidden bg-stone-100">
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
          />
          {category && (
            <span
              className="absolute top-3 left-3 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full text-white shadow-sm"
              style={{ backgroundColor: badgeColor }}
            >
              {category.name}
            </span>
          )}
        </div>
        <div className="p-5 flex flex-col flex-1">
          <h2
            className={`font-serif-editorial font-bold text-stone-900 dark:text-stone-100 leading-snug group-hover:opacity-80 transition-opacity ${
              variant === "featured" ? "text-xl" : "text-lg"
            }`}
          >
            {article.title}
          </h2>
          {article.subtitle && (
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400 line-clamp-2 leading-relaxed">
              {article.subtitle}
            </p>
          )}
          <div className="mt-auto pt-4 flex items-center justify-between text-xs text-stone-600 dark:text-stone-300">
            <span className="font-medium text-stone-700 dark:text-stone-300">
              {article.authorName}
            </span>
            <span>{formatDate(article.publishedAt)}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
