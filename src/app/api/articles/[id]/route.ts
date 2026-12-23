import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import {
  ensureUniqueSlug,
  estimateReadingTime,
  isArticleLive,
  readDb,
  writeDb,
} from "@/lib/store";
import { Article } from "@/types/news";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const article = db.articles.find((a) => a.id === id || a.slug === id);
  if (!article) {
    return NextResponse.json({ error: "Notícia não encontrada." }, { status: 404 });
  }

  if (!isArticleLive(article) && !(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Notícia não encontrada." }, { status: 404 });
  }

  return NextResponse.json(article);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const body = (await request.json()) as Partial<Article>;
  const db = readDb();
  const idx = db.articles.findIndex((a) => a.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Notícia não encontrada." }, { status: 404 });
  }

  if (body.placement === "hero") {
    db.articles = db.articles.map((a) =>
      a.id !== id && a.placement === "hero" ? { ...a, placement: "featured" } : a
    );
  }

  const existing = db.articles[idx];
  const nextContent =
    body.content !== undefined ? body.content.trim() : existing.content;
  const nextTitle =
    body.title !== undefined ? body.title.trim() : existing.title;

  let nextSlug = existing.slug;
  if (body.slug?.trim() && body.slug.trim() !== existing.slug) {
    nextSlug = ensureUniqueSlug(db.articles, body.slug.trim(), id);
  } else if (body.title && body.title.trim() !== existing.title && !body.slug?.trim()) {
    nextSlug = ensureUniqueSlug(db.articles, body.title.trim(), id);
  }

  const updated: Article = {
    ...existing,
    ...body,
    id: existing.id,
    title: nextTitle,
    content: nextContent,
    slug: nextSlug,
    updatedAt: new Date().toISOString(),
    readingTimeMinutes: estimateReadingTime(nextContent),
  };

  db.articles[idx] = updated;
  writeDb(db);
  return NextResponse.json(updated);
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const { id } = await context.params;
  const db = readDb();
  const before = db.articles.length;
  db.articles = db.articles.filter((a) => a.id !== id);
  if (db.articles.length === before) {
    return NextResponse.json({ error: "Notícia não encontrada." }, { status: 404 });
  }

  writeDb(db);
  return NextResponse.json({ ok: true });
}
