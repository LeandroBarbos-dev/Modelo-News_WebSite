"use client";

import { BarChart3, Eye, Heart, Mail, MessageSquare, Users } from "lucide-react";
import { Article, Category, Comment, ContactSubmission, Subscriber } from "@/types/news";

interface AnalyticsPanelProps {
  articles: Article[];
  categories: Category[];
  comments: Comment[];
  subscribers: Subscriber[];
  contacts: ContactSubmission[];
  accentColor: string;
}

export function AnalyticsPanel({
  articles,
  categories,
  comments,
  subscribers,
  contacts,
  accentColor,
}: AnalyticsPanelProps) {
  const totalViews = articles.reduce((s, a) => s + a.views, 0);
  const totalLikes = articles.reduce((s, a) => s + (a.likes ?? 0), 0);
  const topArticles = [...articles]
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);
  const maxViews = Math.max(1, topArticles[0]?.views ?? 1);

  const commentCountByArticle = new Map<string, number>();
  for (const c of comments) {
    commentCountByArticle.set(
      c.articleId,
      (commentCountByArticle.get(c.articleId) ?? 0) + 1
    );
  }

  const categoryStats = categories
    .map((cat) => {
      const catArticles = articles.filter((a) => a.categoryId === cat.id);
      const views = catArticles.reduce((s, a) => s + a.views, 0);
      const likes = catArticles.reduce((s, a) => s + (a.likes ?? 0), 0);
      return {
        ...cat,
        count: catArticles.length,
        views,
        likes,
      };
    })
    .sort((a, b) => b.views - a.views);

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Eye className="w-4 h-4" />
            Leituras Totais
          </div>
          <p className="text-2xl font-bold text-stone-900 mt-1">
            {totalViews.toLocaleString("pt-BR")}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Heart className="w-4 h-4" />
            Curtidas Totais
          </div>
          <p className="text-2xl font-bold text-stone-900 mt-1">
            {totalLikes.toLocaleString("pt-BR")}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <MessageSquare className="w-4 h-4" />
            Comentários
          </div>
          <p className="text-2xl font-bold text-stone-900 mt-1">
            {comments.length}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Users className="w-4 h-4" />
            Assinantes
          </div>
          <p className="text-2xl font-bold text-stone-900 mt-1">
            {subscribers.length}
          </p>
        </div>

        <div className="bg-white border border-stone-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-stone-500">
            <Mail className="w-4 h-4" />
            Contatos / Pautas
          </div>
          <p className="text-2xl font-bold text-stone-900 mt-1">
            {contacts.length}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Articles */}
        <div className="lg:col-span-7 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
            <BarChart3 className="w-4 h-4" style={{ color: accentColor }} />
            <h3 className="font-serif-editorial text-lg font-bold text-stone-900">
              Notícias com Maior Audiência
            </h3>
          </div>

          <div className="space-y-4">
            {topArticles.map((art) => {
              const pct = Math.round((art.views / maxViews) * 100);
              const cmts = commentCountByArticle.get(art.id) ?? 0;
              return (
                <div key={art.id} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
                    <span className="font-semibold text-stone-800 truncate min-w-0 flex-1">
                      {art.title}
                    </span>
                    <span className="text-xs text-stone-500 shrink-0">
                      {art.views} views · {art.likes ?? 0} curtidas · {cmts} com.
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-stone-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: accentColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Performance */}
        <div className="lg:col-span-5 bg-white border border-stone-200 rounded-xl p-6 space-y-4">
          <h3 className="font-serif-editorial text-lg font-bold text-stone-900 border-b border-stone-100 pb-3">
            Desempenho por Editoria
          </h3>

          <div className="divide-y divide-stone-100">
            {categoryStats.map((cat) => (
              <div
                key={cat.id}
                className="py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  <div>
                    <p className="text-sm font-semibold text-stone-900">
                      {cat.name}
                    </p>
                    <p className="text-xs text-stone-500">
                      {cat.count} {cat.count === 1 ? "notícia" : "notícias"}
                    </p>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <p className="font-bold text-stone-900">
                    {cat.views.toLocaleString("pt-BR")} views
                  </p>
                  <p className="text-stone-500">{cat.likes} curtidas</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
