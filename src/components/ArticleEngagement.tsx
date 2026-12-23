"use client";

import { useEffect, useState } from "react";
import { Bookmark, Heart, MessageSquare, Send } from "lucide-react";
import { Comment } from "@/types/news";

interface ArticleEngagementProps {
  articleId: string;
  initialLikes: number;
  initialComments: Comment[];
  accentColor: string;
}

export function ArticleEngagement({
  articleId,
  initialLikes,
  initialComments,
  accentColor,
}: ArticleEngagementProps) {
  const [likes, setLikes] = useState(initialLikes);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);

  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [authorName, setAuthorName] = useState("");
  const [content, setContent] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      const likedIds = JSON.parse(
        localStorage.getItem("news-liked") || "[]"
      ) as string[];
      setLiked(likedIds.includes(articleId));

      const savedIds = JSON.parse(
        localStorage.getItem("news-saved") || "[]"
      ) as string[];
      setSaved(savedIds.includes(articleId));
    } catch {
      // ignore storage errors
    }
  }, [articleId]);

  async function toggleLike() {
    const delta = liked ? -1 : 1;
    setLiked(!liked);
    setLikes((prev) => Math.max(0, prev + delta));

    try {
      const likedIds = JSON.parse(
        localStorage.getItem("news-liked") || "[]"
      ) as string[];
      const nextIds = liked
        ? likedIds.filter((id) => id !== articleId)
        : [...new Set([...likedIds, articleId])];
      localStorage.setItem("news-liked", JSON.stringify(nextIds));

      const res = await fetch(`/api/articles/${articleId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ delta }),
      });
      if (res.ok) {
        const data = (await res.json()) as { likes: number };
        setLikes(data.likes);
      }
    } catch {
      // keep optimistic state
    }
  }

  function toggleSave() {
    try {
      const savedIds = JSON.parse(
        localStorage.getItem("news-saved") || "[]"
      ) as string[];
      const nextIds = saved
        ? savedIds.filter((id) => id !== articleId)
        : [...new Set([...savedIds, articleId])];
      localStorage.setItem("news-saved", JSON.stringify(nextIds));
      setSaved(!saved);
    } catch {
      // ignore
    }
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    if (!authorName.trim() || !content.trim()) {
      setError("Preencha seu nome e comentário.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ articleId, authorName, content, website }),
      });
      const data = (await res.json()) as {
        error?: string;
        comment?: Comment;
        pendingReview?: boolean;
        message?: string;
      };
      if (!res.ok) {
        setError(data.error || "Erro ao enviar comentário.");
        return;
      }
      if (data.pendingReview) {
        setNotice(
          data.message ||
            "Seu comentário foi enviado para análise da moderação."
        );
      } else if (data.comment) {
        setComments((prev) => [data.comment!, ...prev]);
        setNotice("Comentário publicado!");
      }
      setContent("");
    } catch {
      setError("Erro de conexão.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-10 space-y-8">
      {/* Action Bar: Like & Save */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleLike}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
              liked
                ? "text-white border-transparent"
                : "bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700"
            }`}
            style={liked ? { backgroundColor: accentColor } : undefined}
          >
            <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
            <span>{liked ? "Curtido" : "Curtir"}</span>
            <span className="px-1.5 py-0.5 rounded bg-black/10 text-xs">
              {likes}
            </span>
          </button>

          <a
            href="#comentarios"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700"
          >
            <MessageSquare className="w-4 h-4" />
            <span>{comments.length} comentários</span>
          </a>
        </div>

        <button
          type="button"
          onClick={toggleSave}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold border transition-colors ${
            saved
              ? "bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 border-transparent"
              : "bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-700"
          }`}
        >
          <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
          <span>{saved ? "Salvo para depois" : "Salvar notícia"}</span>
        </button>
      </div>

      {/* Comments Section */}
      <section
        id="comentarios"
        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-2xl p-6 sm:p-8 space-y-6"
      >
        <h2 className="font-serif-editorial text-2xl font-bold text-stone-900 dark:text-stone-100">
          Comentários ({comments.length})
        </h2>

        <form onSubmit={handleComment} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="Seu nome"
              className="px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
              required
            />
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              aria-hidden="true"
              className="hidden"
            />
          </div>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Escreva sua opinião com respeito..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-stone-400"
            required
          />
          {error && <p className="text-xs text-red-600">{error}</p>}
          {notice && (
            <p className="text-xs text-amber-700 dark:text-amber-400 font-medium">
              {notice}
            </p>
          )}
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: accentColor }}
          >
            <Send className="w-3.5 h-3.5" />
            {submitting ? "Publicando..." : "Publicar Comentário"}
          </button>
        </form>

        <div className="divide-y divide-stone-200 dark:divide-stone-800">
          {comments.length === 0 ? (
            <p className="text-sm text-stone-500 dark:text-stone-400 py-4">
              Seja o primeiro a comentar esta notícia.
            </p>
          ) : (
            comments.map((cmt) => (
              <div key={cmt.id} className="py-4">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="font-semibold text-sm text-stone-900 dark:text-stone-100">
                    {cmt.authorName}
                  </span>
                  <span className="text-xs text-stone-600 dark:text-stone-300">
                    {new Intl.DateTimeFormat("pt-BR", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    }).format(new Date(cmt.createdAt))}
                  </span>
                </div>
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                  {cmt.content}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
