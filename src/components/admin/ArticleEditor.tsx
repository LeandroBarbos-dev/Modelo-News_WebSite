"use client";

import { useRef, useState } from "react";
import {
  Bold,
  Eye,
  Heading2,
  ImagePlus,
  Italic,
  List,
  Quote,
  Save,
  Upload,
  X,
} from "lucide-react";
import { ArticleContent } from "@/lib/markdown";
import { Article, ArticlePlacement, ArticleStatus, Category } from "@/types/news";

interface ArticleEditorProps {
  initialArticle?: Article | null;
  categories: Category[];
  accentColor: string;
  onSave: (saved: Article) => void;
  onCancel: () => void;
}

export function ArticleEditor({
  initialArticle,
  categories,
  accentColor,
  onSave,
  onCancel,
}: ArticleEditorProps) {
  const [title, setTitle] = useState(initialArticle?.title ?? "");
  const [slug, setSlug] = useState(initialArticle?.slug ?? "");
  const [subtitle, setSubtitle] = useState(initialArticle?.subtitle ?? "");
  const [publishedAt, setPublishedAt] = useState(() => {
    const d = initialArticle?.publishedAt
      ? new Date(initialArticle.publishedAt)
      : new Date();
    const local = new Date(d.getTime() - d.getTimezoneOffset() * 60_000);
    return local.toISOString().slice(0, 16);
  });
  const [content, setContent] = useState(initialArticle?.content ?? "");
  const [coverImage, setCoverImage] = useState(
    initialArticle?.coverImage ?? "/images/cover-1.svg"
  );
  const [coverCaption, setCoverCaption] = useState(
    initialArticle?.coverCaption ?? ""
  );
  const [categoryId, setCategoryId] = useState(
    initialArticle?.categoryId ?? categories[0]?.id ?? ""
  );
  const [authorName, setAuthorName] = useState(
    initialArticle?.authorName ?? "Redação"
  );
  const [authorRole, setAuthorRole] = useState(
    initialArticle?.authorRole ?? "Jornalista"
  );
  const [status, setStatus] = useState<ArticleStatus>(
    initialArticle?.status ?? "published"
  );
  const [placement, setPlacement] = useState<ArticlePlacement>(
    initialArticle?.placement ?? "standard"
  );
  const [breaking, setBreaking] = useState(Boolean(initialArticle?.breaking));

  const [previewMode, setPreviewMode] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingInline, setUploadingInline] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const coverFileRef = useRef<HTMLInputElement>(null);
  const inlineFileRef = useRef<HTMLInputElement>(null);

  async function uploadFile(file: File): Promise<string | null> {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: form });
    if (!res.ok) {
      const data = (await res.json()) as { error?: string };
      setError(data.error || "Falha ao enviar imagem.");
      return null;
    }
    const data = (await res.json()) as { url: string };
    return data.url;
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError("");
    const url = await uploadFile(file);
    if (url) setCoverImage(url);
    setUploadingCover(false);
    e.target.value = "";
  }

  async function handleInlineUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingInline(true);
    setError("");
    const url = await uploadFile(file);
    if (url) {
      insertSnippet(`\n![Legenda da foto](${url})\n`);
    }
    setUploadingInline(false);
    e.target.value = "";
  }

  function insertSnippet(before: string, after = "") {
    const el = textareaRef.current;
    if (!el) {
      setContent((prev) => prev + before + after);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end);
    const next =
      content.slice(0, start) + before + selected + after + content.slice(end);
    setContent(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + before.length + selected.length + after.length;
      el.setSelectionRange(cursor, cursor);
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim() || !content.trim()) {
      setError("Preencha pelo menos o título e o texto da notícia.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title,
        slug: slug.trim() || undefined,
        subtitle,
        content,
        coverImage,
        coverCaption,
        categoryId,
        authorName,
        authorRole,
        status,
        placement,
        breaking,
        publishedAt: publishedAt ? new Date(publishedAt).toISOString() : undefined,
      };

      const url = initialArticle
        ? `/api/articles/${initialArticle.id}`
        : "/api/articles";
      const method = initialArticle ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setError(data.error || "Erro ao salvar notícia.");
        setSaving(false);
        return;
      }

      const saved = (await res.json()) as Article;
      onSave(saved);
    } catch {
      setError("Erro de conexão ao salvar.");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-stone-200">
        <div>
          <h2 className="font-serif-editorial text-xl font-bold text-stone-900">
            {initialArticle ? "Editar Notícia" : "Nova Notícia"}
          </h2>
          <p className="text-xs text-stone-500">
            Adicione título, foto de capa, texto formatado e defina onde aparece na capa.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewMode((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
          >
            <Eye className="w-4 h-4" />
            {previewMode ? "Voltar ao Editor" : "Pré-visualizar"}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-600 hover:bg-stone-50"
          >
            <X className="w-4 h-4" />
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-white disabled:opacity-60"
            style={{ backgroundColor: accentColor }}
          >
            <Save className="w-4 h-4" />
            {saving ? "Salvando..." : "Salvar Notícia"}
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {previewMode ? (
        <div className="bg-white border border-stone-200 rounded-2xl p-6 sm:p-10 max-w-4xl mx-auto">
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-stone-900">
            {title || "Sem título"}
          </h1>
          {subtitle && (
            <p className="mt-3 text-lg text-stone-600">{subtitle}</p>
          )}
          <p className="mt-4 text-xs text-stone-500">
            Por <strong>{authorName}</strong> ({authorRole})
          </p>
          {coverImage && (
            <figure className="my-6">
              <img
                src={coverImage}
                alt={title}
                className="w-full max-h-[420px] object-cover rounded-xl"
              />
              {coverCaption && (
                <figcaption className="mt-2 text-xs text-stone-500 italic">
                  {coverCaption}
                </figcaption>
              )}
            </figure>
          )}
          <ArticleContent content={content || "*Nenhum texto inserido.*"} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main content column */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Título da Notícia *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Nova descoberta transforma setor de energia..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 text-stone-900 font-serif-editorial text-lg font-bold focus:outline-none focus:ring-2 focus:ring-stone-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Subtítulo / Linha fina
                </label>
                <textarea
                  rows={2}
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Resumo curto que aparece abaixo do título e nos cards da capa..."
                  className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-sm text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
            </div>

            {/* Body Editor */}
            <div className="bg-white border border-stone-200 rounded-xl overflow-hidden">
              <div className="flex flex-wrap items-center gap-1 px-3 py-2 bg-stone-50 border-b border-stone-200">
                <button
                  type="button"
                  onClick={() => insertSnippet("\n## Subtítulo\n")}
                  title="Subtítulo"
                  className="p-2 rounded hover:bg-stone-200 text-stone-700"
                >
                  <Heading2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("**", "**")}
                  title="Negrito"
                  className="p-2 rounded hover:bg-stone-200 text-stone-700"
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("*", "*")}
                  title="Itálico"
                  className="p-2 rounded hover:bg-stone-200 text-stone-700"
                >
                  <Italic className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet('\n> "Citação"\n')}
                  title="Citação"
                  className="p-2 rounded hover:bg-stone-200 text-stone-700"
                >
                  <Quote className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => insertSnippet("\n- Item da lista\n")}
                  title="Lista"
                  className="p-2 rounded hover:bg-stone-200 text-stone-700"
                >
                  <List className="w-4 h-4" />
                </button>
                <div className="h-5 w-px bg-stone-300 mx-1" />
                <input
                  ref={inlineFileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleInlineUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => inlineFileRef.current?.click()}
                  disabled={uploadingInline}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-semibold bg-white border border-stone-300 text-stone-700 hover:bg-stone-100"
                >
                  <ImagePlus className="w-3.5 h-3.5" />
                  {uploadingInline ? "Enviando..." : "Inserir Foto no Texto"}
                </button>
              </div>

              <textarea
                ref={textareaRef}
                rows={16}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Escreva o texto completo da notícia aqui. Separe parágrafos com uma linha em branco..."
                className="w-full p-4 text-sm sm:text-base text-stone-800 leading-relaxed focus:outline-none resize-y"
                required
              />
            </div>
          </div>

          {/* Sidebar settings */}
          <div className="lg:col-span-4 space-y-5">
            {/* Cover Photo */}
            <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600">
                Foto de Capa
              </label>

              {coverImage && (
                <div className="aspect-[16/9] rounded-lg overflow-hidden bg-stone-100 border border-stone-200">
                  <img
                    src={coverImage}
                    alt="Capa"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <input
                ref={coverFileRef}
                type="file"
                accept="image/*"
                onChange={handleCoverUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => coverFileRef.current?.click()}
                disabled={uploadingCover}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                <Upload className="w-4 h-4" />
                {uploadingCover ? "Enviando foto..." : "Enviar Foto do Computador"}
              </button>

              <div>
                <label className="block text-[11px] text-stone-500 mb-1">
                  Ou cole a URL da imagem
                </label>
                <input
                  type="text"
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://... ou /images/cover-1.svg"
                  className="w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs text-stone-800"
                />
              </div>

              <div>
                <label className="block text-[11px] text-stone-500 mb-1">
                  Legenda / Crédito da foto
                </label>
                <input
                  type="text"
                  value={coverCaption}
                  onChange={(e) => setCoverCaption(e.target.value)}
                  placeholder="Foto: Divulgação"
                  className="w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs text-stone-800"
                />
              </div>
            </div>

            {/* Publication & Placement */}
            <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
                >
                  <option value="published">Publicado (visível aos leitores)</option>
                  <option value="draft">Rascunho (oculto)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Posição na Página Inicial
                </label>
                <select
                  value={placement}
                  onChange={(e) => setPlacement(e.target.value as ArticlePlacement)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
                >
                  <option value="hero">Manchete Principal (Topo)</option>
                  <option value="featured">Destaques da Capa</option>
                  <option value="standard">Feed Últimas Notícias</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1.5">
                  Editoria / Categoria
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2.5 text-sm text-stone-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={breaking}
                  onChange={(e) => setBreaking(e.target.checked)}
                  className="rounded border-stone-300"
                />
                <span>Marcar com selo &ldquo;Urgente&rdquo;</span>
              </label>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Slug (URL da notícia)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="gerado-automaticamente-do-titulo"
                  className="w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs text-stone-700"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-1">
                  Data e Hora de Publicação
                </label>
                <input
                  type="datetime-local"
                  value={publishedAt}
                  onChange={(e) => setPublishedAt(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg border border-stone-300 text-xs text-stone-700"
                />
              </div>
            </div>

            {/* Author */}
            <div className="bg-white border border-stone-200 rounded-xl p-5 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600">
                Autoria
              </label>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Nome do autor"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
              />
              <input
                type="text"
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value)}
                placeholder="Cargo (ex: Repórter)"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
