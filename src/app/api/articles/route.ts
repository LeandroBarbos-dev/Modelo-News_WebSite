import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { ensureUniqueSlug, estimateReadingTime, isArticleLive, readDb, writeDb } from "@/lib/store";
import { Article } from "@/types/news";

export async function GET(request: NextRequest) {
  const db = readDb();
  const status = request.nextUrl.searchParams.get("status");
  const category = request.nextUrl.searchParams.get("category");
  const q = request.nextUrl.searchParams.get("q")?.toLowerCase().trim();
  const includeDrafts = status === "all" && (await isAdminAuthenticated());

  let list = db.articles;
  if (!includeDrafts) {
    list = list.filter(isArticleLive);
  }
  if (category) {
    const cat = db.categories.find((c) => c.slug === category || c.id === category);
    if (cat) {
      list = list.filter((a) => a.categoryId === cat.id);
    }
  }
  if (q) {
    list = list.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.subtitle.toLowerCase().includes(q) ||
        a.content.toLowerCase().includes(q)
    );
  }

  list = [...list].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return NextResponse.json(list);
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as Partial<Article>;
  if (!body.title?.trim() || !body.content?.trim()) {
    return NextResponse.json(
      { error: "Título e texto da notícia são obrigatórios." },
      { status: 400 }
    );
  }

  const db = readDb();
  const now = new Date().toISOString();
  const slug = ensureUniqueSlug(db.articles, body.slug?.trim() || body.title.trim());

  // If setting this article as "hero", demote previous hero to "featured"
  if (body.placement === "hero") {
    db.articles = db.articles.map((a) =>
      a.placement === "hero" ? { ...a, placement: "featured" } : a
    );
  }

  const article: Article = {
    id: `art-${Date.now()}`,
    title: body.title.trim(),
    subtitle: body.subtitle?.trim() || "",
    slug,
    content: body.content.trim(),
    coverImage: body.coverImage?.trim() || "/images/cover-1.svg",
    coverCaption: body.coverCaption?.trim() || "",
    categoryId: body.categoryId || db.categories[0]?.id || "cat-politica",
    authorName: body.authorName?.trim() || "Redação",
    authorRole: body.authorRole?.trim() || "Jornalista",
    status: body.status === "draft" ? "draft" : "published",
    placement: body.placement || "standard",
    breaking: Boolean(body.breaking),
    publishedAt: body.publishedAt || now,
    updatedAt: now,
    readingTimeMinutes: estimateReadingTime(body.content),
    views: 0,
    likes: 0,
  };

  db.articles.unshift(article);
  writeDb(db);

  return NextResponse.json(article, { status: 201 });
}
