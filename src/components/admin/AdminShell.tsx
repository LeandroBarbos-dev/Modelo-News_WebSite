"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  Download,
  Edit3,
  Eye,
  Flame,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Newspaper,
  Palette,
  Plus,
  Search,
  Star,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { AnalyticsPanel } from "@/components/admin/AnalyticsPanel";
import { ArticleEditor } from "@/components/admin/ArticleEditor";
import { SiteSettingsPanel } from "@/components/admin/SiteSettingsPanel";
import {
  Article,
  ArticlePlacement,
  Category,
  Comment,
  ContactStatus,
  ContactSubmission,
  SiteConfig,
  Subscriber,
} from "@/types/news";

interface AdminShellProps {
  initialAuthenticated: boolean;
  initialConfig: Omit<SiteConfig, "adminPassword">;
  initialCategories: Category[];
  initialArticles: Article[];
  initialComments: Comment[];
  initialSubscribers: Subscriber[];
  initialContacts: ContactSubmission[];
}

type AdminTab =
  | "articles"
  | "highlights"
  | "analytics"
  | "inbox"
  | "categories"
  | "settings";

export function AdminShell({
  initialAuthenticated,
  initialConfig,
  initialCategories,
  initialArticles,
  initialComments,
  initialSubscribers,
  initialContacts,
}: AdminShellProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  const [config, setConfig] = useState(initialConfig);
  const [categories, setCategories] = useState(initialCategories);
  const [articles, setArticles] = useState(initialArticles);
  const [comments, setComments] = useState(initialComments);
  const [subscribers, setSubscribers] = useState(initialSubscribers);
  const [contacts, setContacts] = useState(initialContacts);

  const [activeTab, setActiveTab] = useState<AdminTab>("articles");
  const [editingArticle, setEditingArticle] = useState<Article | null | undefined>(
    undefined
  ); // undefined = list view, null = new article, Article = editing

  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState("#1d4ed8");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editingCatName, setEditingCatName] = useState("");
  const [editingCatColor, setEditingCatColor] = useState("#1d4ed8");
  const [catError, setCatError] = useState("");

  const [articleSearch, setArticleSearch] = useState("");
  const [articleStatusFilter, setArticleStatusFilter] = useState<
    "all" | "published" | "scheduled" | "draft"
  >("all");
  const [articleCatFilter, setArticleCatFilter] = useState("all");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (!res.ok) {
      setLoginError("Senha incorreta.");
      return;
    }
    // Reload protected admin data after auth
    const [artsRes, cmtsRes, subsRes, cntsRes] = await Promise.all([
      fetch("/api/articles?status=all"),
      fetch("/api/comments"),
      fetch("/api/subscribers"),
      fetch("/api/contacts"),
    ]);
    if (artsRes.ok) setArticles((await artsRes.json()) as Article[]);
    if (cmtsRes.ok) setComments((await cmtsRes.json()) as Comment[]);
    if (subsRes.ok) setSubscribers((await subsRes.json()) as Subscriber[]);
    if (cntsRes.ok) setContacts((await cntsRes.json()) as ContactSubmission[]);
    setAuthenticated(true);
    setPassword("");
  }

  async function handleApproveComment(id: string) {
    const res = await fetch("/api/comments", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status: "approved" }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Comment;
      setComments((prev) => prev.map((c) => (c.id === id ? updated : c)));
    }
  }

  async function handleDeleteComment(id: string) {
    const res = await fetch(`/api/comments?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setComments((prev) => prev.filter((c) => c.id !== id));
    }
  }

  async function handleContactStatus(id: string, status: ContactStatus) {
    const res = await fetch("/api/contacts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setContacts((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status } : c))
      );
    }
  }

  async function handleDeleteContact(id: string) {
    const res = await fetch(`/api/contacts?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setContacts((prev) => prev.filter((c) => c.id !== id));
    }
  }

  async function handleLogout() {
    await fetch("/api/auth", { method: "DELETE" });
    setAuthenticated(false);
  }

  async function handleDeleteArticle(id: string) {
    if (!confirm("Tem certeza que deseja excluir esta notícia?")) return;
    const res = await fetch(`/api/articles/${id}`, { method: "DELETE" });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.id !== id));
    }
  }

  async function handleQuickPlacement(id: string, placement: ArticlePlacement) {
    const res = await fetch(`/api/articles/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ placement }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Article;
      setArticles((prev) =>
        prev.map((a) => {
          if (a.id === id) return updated;
          if (placement === "hero" && a.placement === "hero") {
            return { ...a, placement: "featured" };
          }
          return a;
        })
      );
    }
  }

  async function handleToggleStatus(article: Article) {
    const nextStatus = article.status === "published" ? "draft" : "published";
    const res = await fetch(`/api/articles/${article.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const updated = (await res.json()) as Article;
      setArticles((prev) => prev.map((a) => (a.id === article.id ? updated : a)));
    }
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    setCatError("");
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCatName, color: newCatColor }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setCatError(data.error || "Erro ao criar editoria.");
      return;
    }
    const created = (await res.json()) as Category;
    setCategories((prev) => [...prev, created]);
    setNewCatName("");
  }

  async function handleDeleteCategory(id: string) {
    setCatError("");
    const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setCatError(data.error || "Erro ao remover editoria.");
      return;
    }
    setCategories((prev) => prev.filter((c) => c.id !== id));
  }

  async function handleSaveCategoryEdit(id: string) {
    setCatError("");
    const res = await fetch("/api/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, name: editingCatName, color: editingCatColor }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setCatError(data.error || "Erro ao atualizar editoria.");
      return;
    }
    const updated = (await res.json()) as Category;
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)));
    setEditingCatId(null);
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-stone-100 flex items-center justify-center p-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 w-full max-w-md shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
              style={{ backgroundColor: config.accentColor }}
            >
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif-editorial text-2xl font-bold text-stone-900">
                Painel do Dono
              </h1>
              <p className="text-xs text-stone-500">{config.siteName}</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1.5">
                Senha de acesso
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha do administrador"
                className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-stone-400"
                autoFocus
              />
              <p className="text-[11px] text-stone-400 mt-1.5">
                Senha padrão do modelo: <code>admin</code> (altere em Configurações).
              </p>
            </div>

            {loginError && (
              <p className="text-xs text-red-600 font-medium">{loginError}</p>
            )}

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: config.accentColor }}
            >
              Entrar no Painel
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-stone-100 text-center">
            <Link
              href="/"
              className="text-xs font-medium text-stone-500 hover:text-stone-900"
            >
              ← Voltar para o portal dos leitores
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const catMap = new Map(categories.map((c) => [c.id, c]));
  const publishedCount = articles.filter((a) => a.status === "published").length;
  const draftCount = articles.filter((a) => a.status === "draft").length;
  const totalViews = articles.reduce((sum, a) => sum + a.views, 0);
  const pendingInboxCount =
    comments.filter((c) => c.status === "pending").length +
    contacts.filter((c) => c.status === "novo").length;

  const filteredArticles = articles.filter((art) => {
    const isScheduled =
      art.status === "published" &&
      new Date(art.publishedAt).getTime() > Date.now();
    if (articleStatusFilter === "published" && (art.status !== "published" || isScheduled)) {
      return false;
    }
    if (articleStatusFilter === "scheduled" && !isScheduled) {
      return false;
    }
    if (articleStatusFilter === "draft" && art.status !== "draft") {
      return false;
    }
    if (articleCatFilter !== "all" && art.categoryId !== articleCatFilter) {
      return false;
    }
    if (articleSearch.trim()) {
      const q = articleSearch.trim().toLowerCase();
      return (
        art.title.toLowerCase().includes(q) ||
        art.authorName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  function exportSubscribersCsv() {
    const header = "nome,email,data_inscricao\n";
    const rows = subscribers
      .map(
        (s) =>
          `"${(s.name || "").replace(/"/g, '""')}","${s.email}","${s.createdAt}"`
      )
      .join("\n");
    const blob = new Blob([header + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "assinantes.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col">
      {/* Top Bar */}
      <header className="bg-stone-950 text-white border-b border-stone-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 min-h-16 py-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <LayoutDashboard className="w-5 h-5 text-stone-400 shrink-0" />
            <div className="min-w-0 flex items-center flex-wrap gap-1.5">
              <span className="font-serif-editorial text-base sm:text-lg font-bold truncate">
                {config.siteName}
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-stone-800 text-stone-300 shrink-0">
                Painel do Dono
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-semibold transition-colors"
            >
              <span className="hidden sm:inline">Ver Site dos Leitores</span>
              <span className="sm:hidden">Ver Site</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-stone-300 hover:text-white hover:bg-stone-800"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Stats Row */}
        {editingArticle === undefined && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-stone-200 rounded-xl p-4">
              <p className="text-xs text-stone-500">Notícias Publicadas</p>
              <p className="text-2xl font-bold text-stone-900 mt-1">
                {publishedCount}
              </p>
            </div>
            <div className="bg-white border border-stone-200 rounded-xl p-4">
              <p className="text-xs text-stone-500">Rascunhos</p>
              <p className="text-2xl font-bold text-stone-900 mt-1">{draftCount}</p>
            </div>
            <div className="bg-white border border-stone-200 rounded-xl p-4">
              <p className="text-xs text-stone-500">Total de Leituras</p>
              <p className="text-2xl font-bold text-stone-900 mt-1">
                {totalViews.toLocaleString("pt-BR")}
              </p>
            </div>
            <div className="bg-white border border-stone-200 rounded-xl p-4">
              <p className="text-xs text-stone-500">Editorias Ativas</p>
              <p className="text-2xl font-bold text-stone-900 mt-1">
                {categories.length}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        {editingArticle === undefined && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-3">
            <nav className="flex flex-wrap gap-2">
              {(
                [
                  { id: "articles", label: "Notícias", icon: Newspaper },
                  { id: "highlights", label: "Capa & Destaques", icon: Flame },
                  { id: "analytics", label: "Analytics", icon: BarChart3 },
                  { id: "inbox", label: "Mensagens & Inscritos", icon: Inbox },
                  { id: "categories", label: "Editorias", icon: Tags },
                  { id: "settings", label: "Personalizar Site", icon: Palette },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors ${
                      active
                        ? "text-white"
                        : "bg-white border border-stone-200 text-stone-700 hover:bg-stone-50"
                    }`}
                    style={active ? { backgroundColor: config.accentColor } : undefined}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                    {tab.id === "inbox" && pendingInboxCount > 0 && (
                      <span
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-red-600 text-white"
                        }`}
                      >
                        {pendingInboxCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => setEditingArticle(null)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold text-white shadow-sm hover:opacity-90"
              style={{ backgroundColor: config.accentColor }}
            >
              <Plus className="w-4 h-4" />
              Postar Nova Notícia
            </button>
          </div>
        )}

        {/* Editor View */}
        {editingArticle !== undefined ? (
          <ArticleEditor
            initialArticle={editingArticle}
            categories={categories}
            accentColor={config.accentColor}
            onCancel={() => setEditingArticle(undefined)}
            onSave={(saved) => {
              setArticles((prev) => {
                const exists = prev.some((a) => a.id === saved.id);
                const next = exists
                  ? prev.map((a) => (a.id === saved.id ? saved : a))
                  : [saved, ...prev];
                if (saved.placement === "hero") {
                  return next.map((a) =>
                    a.id !== saved.id && a.placement === "hero"
                      ? { ...a, placement: "featured" }
                      : a
                  );
                }
                return next;
              });
              setEditingArticle(undefined);
            }}
          />
        ) : activeTab === "articles" ? (
          /* Articles Table */
          <div className="space-y-4">
            <div className="bg-white border border-stone-200 rounded-xl p-3 sm:p-4 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  placeholder="Filtrar notícias por título ou autor..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 text-xs sm:text-sm bg-stone-50"
                />
              </div>
              <select
                value={articleStatusFilter}
                onChange={(e) =>
                  setArticleStatusFilter(
                    e.target.value as "all" | "published" | "scheduled" | "draft"
                  )
                }
                className="px-3 py-2 rounded-lg border border-stone-300 text-xs sm:text-sm bg-white"
              >
                <option value="all">Todos os status</option>
                <option value="published">Publicadas</option>
                <option value="scheduled">Agendadas</option>
                <option value="draft">Rascunhos</option>
              </select>
              <select
                value={articleCatFilter}
                onChange={(e) => setArticleCatFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-stone-300 text-xs sm:text-sm bg-white"
              >
                <option value="all">Todas as editorias</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="divide-y divide-stone-200">
                {filteredArticles.length === 0 ? (
                  <p className="p-6 text-sm text-stone-500 text-center">
                    Nenhuma notícia corresponde aos filtros selecionados.
                  </p>
                ) : (
                  filteredArticles.map((art) => {
                    const cat = catMap.get(art.categoryId);
                    const isScheduled =
                      art.status === "published" &&
                      new Date(art.publishedAt).getTime() > Date.now();
                    return (
                      <div
                        key={art.id}
                        className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-stone-50/70"
                      >
                        <div className="flex items-start gap-3 sm:gap-4 min-w-0 w-full">
                          <img
                            src={art.coverImage}
                            alt={art.title}
                            className="w-20 sm:w-24 h-16 rounded-lg object-cover bg-stone-100 shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              {cat && (
                                <span
                                  className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full text-white"
                                  style={{ backgroundColor: cat.color }}
                                >
                                  {cat.name}
                                </span>
                              )}
                              <button
                                onClick={() => handleToggleStatus(art)}
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                  isScheduled
                                    ? "bg-purple-100 text-purple-800"
                                    : art.status === "published"
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {isScheduled
                                  ? "Agendada"
                                  : art.status === "published"
                                  ? "Publicado"
                                  : "Rascunho"}
                              </button>
                          {art.placement === "hero" && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-stone-900 text-white">
                              Manchete Principal
                            </span>
                          )}
                          {art.placement === "featured" && (
                            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                              Destaque
                            </span>
                          )}
                        </div>
                        <h3 className="font-serif-editorial font-bold text-stone-900 truncate">
                          {art.title}
                        </h3>
                        <p className="text-xs text-stone-500 mt-0.5">
                          Por {art.authorName} · {art.views} leituras
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {art.status === "published" && (
                        <Link
                          href={`/noticia/${art.slug}`}
                          target="_blank"
                          title="Ver no site"
                          className="p-2 rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-100"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                      )}
                      <button
                        onClick={() => setEditingArticle(art)}
                        title="Editar"
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-100"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteArticle(art.id)}
                        title="Excluir"
                        className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
                  })
                )}
              </div>
            </div>
          </div>
        ) : activeTab === "highlights" ? (
          /* Highlights & Home Layout Manager */
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
            <div>
              <h2 className="font-serif-editorial text-xl font-bold text-stone-900">
                Configurar o que aparece no Início
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                Escolha rapidamente qual notícia ocupa a Manchete Principal (topo) e quais ficam nos Destaques da Capa.
              </p>
            </div>

            <div className="divide-y divide-stone-200">
              {articles
                .filter((a) => a.status === "published")
                .map((art) => (
                  <div
                    key={art.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-stone-900 truncate">
                        {art.title}
                      </p>
                      <p className="text-xs text-stone-500">
                        {catMap.get(art.categoryId)?.name} · {art.authorName}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {(
                        [
                          { key: "hero", label: "Manchete Topo", icon: Star },
                          { key: "featured", label: "Destaque", icon: Flame },
                          { key: "standard", label: "Feed Normal", icon: Newspaper },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = art.placement === opt.key;
                        return (
                          <button
                            key={opt.key}
                            onClick={() => handleQuickPlacement(art.id, opt.key)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                              active
                                ? "text-white border-transparent"
                                : "bg-white border-stone-300 text-stone-600 hover:bg-stone-50"
                            }`}
                            style={
                              active
                                ? { backgroundColor: config.accentColor }
                                : undefined
                            }
                          >
                            <Icon className="w-3.5 h-3.5" />
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : activeTab === "analytics" ? (
          <AnalyticsPanel
            articles={articles}
            categories={categories}
            comments={comments}
            subscribers={subscribers}
            contacts={contacts}
            accentColor={config.accentColor}
          />
        ) : activeTab === "inbox" ? (
          <div className="space-y-6">
            {/* Contacts & Ad Requests */}
            <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
              <h2 className="font-serif-editorial text-xl font-bold text-stone-900">
                Pautas, Pedidos de Divulgação & Contatos ({contacts.length})
              </h2>
              {contacts.length === 0 ? (
                <p className="text-sm text-stone-500">
                  Nenhuma mensagem recebida ainda pelo formulário de contato.
                </p>
              ) : (
                <div className="divide-y divide-stone-200">
                  {contacts.map((cnt) => (
                    <div key={cnt.id} className="py-4 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-stone-900 text-white">
                            {cnt.type === "pauta"
                              ? "Pauta / Notícia"
                              : cnt.type === "divulgacao"
                              ? "Divulgação / Anúncio"
                              : "Contato"}
                          </span>
                          <span className="font-semibold text-sm text-stone-900">
                            {cnt.subject}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={cnt.status}
                            onChange={(e) =>
                              handleContactStatus(
                                cnt.id,
                                e.target.value as ContactStatus
                              )
                            }
                            className="text-xs border border-stone-300 rounded-lg px-2 py-1 bg-white"
                          >
                            <option value="novo">Novo</option>
                            <option value="lido">Lido</option>
                            <option value="respondido">Respondido</option>
                          </select>
                          <button
                            onClick={() => handleDeleteContact(cnt.id)}
                            className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-stone-500">
                        De <strong>{cnt.name}</strong> ({cnt.email})
                      </p>
                      <p className="text-sm text-stone-700 bg-stone-50 p-3 rounded-lg">
                        {cnt.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Subscribers */}
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif-editorial text-xl font-bold text-stone-900">
                    Assinantes de Notificações ({subscribers.length})
                  </h2>
                  {subscribers.length > 0 && (
                    <button
                      type="button"
                      onClick={exportSubscribersCsv}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Exportar CSV
                    </button>
                  )}
                </div>
                {subscribers.length === 0 ? (
                  <p className="text-sm text-stone-500">
                    Nenhum leitor inscrito ainda.
                  </p>
                ) : (
                  <ul className="divide-y divide-stone-100 text-sm">
                    {subscribers.map((sub) => (
                      <li
                        key={sub.id}
                        className="py-2.5 flex items-center justify-between"
                      >
                        <div>
                          <p className="font-medium text-stone-900">
                            {sub.email}
                          </p>
                          {sub.name && (
                            <p className="text-xs text-stone-500">{sub.name}</p>
                          )}
                        </div>
                        <span className="text-xs text-stone-400">
                          {new Intl.DateTimeFormat("pt-BR").format(
                            new Date(sub.createdAt)
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Comment Moderation */}
              <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-serif-editorial text-xl font-bold text-stone-900">
                    Moderação de Comentários ({comments.length})
                  </h2>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700">
                    Modo: {config.moderationMode === "manual" ? "Manual" : config.moderationMode === "open" ? "Aberto" : "Autônomo"}
                  </span>
                </div>
                {comments.length === 0 ? (
                  <p className="text-sm text-stone-500">
                    Nenhum comentário registrado.
                  </p>
                ) : (
                  <div className="divide-y divide-stone-100">
                    {comments.map((cmt) => {
                      const art = articles.find((a) => a.id === cmt.articleId);
                      const isPending = cmt.status === "pending";
                      return (
                        <div
                          key={cmt.id}
                          className={`py-3 flex items-start justify-between gap-3 ${
                            isPending ? "bg-amber-50/60 -mx-3 px-3 rounded-lg" : ""
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <span
                                className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                  isPending
                                    ? "bg-amber-200 text-amber-900"
                                    : "bg-emerald-100 text-emerald-800"
                                }`}
                              >
                                {isPending ? "Aguardando revisão" : "Aprovado"}
                              </span>
                              <span className="text-xs text-stone-500">
                                <strong>{cmt.authorName}</strong> em{" "}
                                <span className="italic">
                                  {art?.title ?? "Notícia removida"}
                                </span>
                              </span>
                            </div>
                            <p className="text-sm text-stone-800">
                              {cmt.content}
                            </p>
                            {cmt.moderationReason && (
                              <p className="text-[11px] text-amber-800 mt-1">
                                Motivo do filtro: {cmt.moderationReason}
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {isPending && (
                              <button
                                onClick={() => handleApproveComment(cmt.id)}
                                title="Aprovar comentário"
                                className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteComment(cmt.id)}
                              title="Remover comentário"
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === "categories" ? (
          /* Categories Manager */
          <div className="bg-white border border-stone-200 rounded-xl p-6 space-y-6">
            <div>
              <h2 className="font-serif-editorial text-xl font-bold text-stone-900">
                Gerenciar Editorias (Categorias)
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                As editorias aparecem no menu superior do site e organizam as notícias.
              </p>
            </div>

            <form
              onSubmit={handleAddCategory}
              className="flex flex-wrap items-end gap-3 bg-stone-50 p-4 rounded-xl border border-stone-200"
            >
              <div className="flex-1 min-w-[200px]">
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Nome da Nova Editoria
                </label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Ex: Esportes, Ciência, Opinião..."
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Cor da Tag
                </label>
                <input
                  type="color"
                  value={newCatColor}
                  onChange={(e) => setNewCatColor(e.target.value)}
                  className="w-12 h-9 rounded border border-stone-300 cursor-pointer"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-semibold text-white"
                style={{ backgroundColor: config.accentColor }}
              >
                Adicionar Editoria
              </button>
            </form>

            {catError && <p className="text-xs text-red-600">{catError}</p>}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="p-3.5 rounded-xl border border-stone-200 space-y-2"
                >
                  {editingCatId === cat.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={editingCatColor}
                        onChange={(e) => setEditingCatColor(e.target.value)}
                        className="w-8 h-8 rounded border border-stone-300 cursor-pointer shrink-0"
                      />
                      <input
                        type="text"
                        value={editingCatName}
                        onChange={(e) => setEditingCatName(e.target.value)}
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-stone-300 text-sm"
                      />
                      <button
                        onClick={() => handleSaveCategoryEdit(cat.id)}
                        title="Salvar"
                        className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-50"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setEditingCatId(null)}
                        title="Cancelar"
                        className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-4 h-4 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color }}
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-sm text-stone-900 truncate">
                            {cat.name}
                          </p>
                          <p className="text-[11px] text-stone-400">/{cat.slug}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setEditingCatName(cat.name);
                            setEditingCatColor(cat.color);
                          }}
                          title="Editar editoria"
                          className="p-1.5 rounded-lg text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteCategory(cat.id)}
                          title="Remover editoria"
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Site Customization */
          <SiteSettingsPanel
            initialConfig={config}
            onSaved={(updated) => setConfig(updated)}
          />
        )}
      </div>
    </div>
  );
}
