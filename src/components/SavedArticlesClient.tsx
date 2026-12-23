"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bookmark, Trash2 } from "lucide-react";
import { Article, Category } from "@/types/news";

export default function SavedArticlesClient({
  articles,
  categories,
  accentColor,
}: {
  articles: Article[];
  categories: Category[];
  accentColor: string;
}) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const ids = JSON.parse(
        localStorage.getItem("news-saved") || "[]"
      ) as string[];
      setSavedIds(ids);
    } catch {
      setSavedIds([]);
    }
    setLoaded(true);
  }, []);

  function removeSaved(id: string) {
    const next = savedIds.filter((item) => item !== id);
    setSavedIds(next);
    localStorage.setItem("news-saved", JSON.stringify(next));
  }

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const savedArticles = articles.filter((a) => savedIds.includes(a.id));

  if (!loaded) {
    return <p className="text-sm text-stone-500">Carregando itens salvos...</p>;
  }

  if (savedArticles.length === 0) {
    return (
      <div className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-10 text-center">
        <Bookmark className="w-8 h-8 mx-auto text-stone-400 mb-3" />
        <h2 className="font-serif-editorial text-xl font-bold text-stone-900 dark:text-stone-100">
          Nenhuma notícia salva ainda
        </h2>
        <p className="text-sm text-stone-600 dark:text-stone-400 mt-2">
          Abra qualquer reportagem e clique em &ldquo;Salvar notícia&rdquo; para ler mais tarde.
        </p>
        <Link
          href="/"
          className="inline-block mt-5 px-4 py-2 rounded-xl text-xs font-semibold text-white"
          style={{ backgroundColor: accentColor }}
        >
          Explorar notícias
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {savedArticles.map((art) => {
        const cat = catMap.get(art.categoryId);
        return (
          <div
            key={art.id}
            className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-xl overflow-hidden flex flex-col"
          >
            <Link href={`/noticia/${art.slug}`} className="block aspect-[16/9] bg-stone-100">
              <img
                src={art.coverImage}
                alt={art.title}
                className="w-full h-full object-cover"
              />
            </Link>
            <div className="p-5 flex flex-col flex-1">
              {cat && (
                <span
                  className="self-start text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full text-white mb-2"
                  style={{ backgroundColor: cat.color }}
                >
                  {cat.name}
                </span>
              )}
              <Link
                href={`/noticia/${art.slug}`}
                className="font-serif-editorial text-lg font-bold text-stone-900 dark:text-stone-100 hover:underline"
              >
                {art.title}
              </Link>
              <div className="mt-auto pt-4 flex items-center justify-between">
                <Link
                  href={`/noticia/${art.slug}`}
                  className="text-xs font-semibold"
                  style={{ color: accentColor }}
                >
                  Ler agora →
                </Link>
                <button
                  type="button"
                  onClick={() => removeSaved(art.id)}
                  title="Remover dos salvos"
                  className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
