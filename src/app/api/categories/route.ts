import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { readDb, slugify, writeDb } from "@/lib/store";
import { Category } from "@/types/news";

export async function GET() {
  const db = readDb();
  return NextResponse.json(db.categories);
}

export async function POST(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as { name?: string; color?: string };
  const name = body.name?.trim();
  if (!name) {
    return NextResponse.json({ error: "Nome da categoria é obrigatório." }, { status: 400 });
  }

  const db = readDb();
  const slug = slugify(name);
  if (db.categories.some((c) => c.slug === slug)) {
    return NextResponse.json({ error: "Já existe uma categoria com este nome." }, { status: 409 });
  }

  const category: Category = {
    id: `cat-${Date.now()}`,
    name,
    slug,
    color: body.color || "#1d4ed8",
  };

  db.categories.push(category);
  writeDb(db);
  return NextResponse.json(category, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as { id?: string; name?: string; color?: string };
  if (!body.id) {
    return NextResponse.json({ error: "ID é obrigatório." }, { status: 400 });
  }

  const db = readDb();
  const idx = db.categories.findIndex((c) => c.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Categoria não encontrada." }, { status: 404 });
  }

  const nextName = body.name?.trim() || db.categories[idx].name;
  db.categories[idx] = {
    ...db.categories[idx],
    name: nextName,
    slug: slugify(nextName),
    color: body.color || db.categories[idx].color,
  };

  writeDb(db);
  return NextResponse.json(db.categories[idx]);
}

export async function DELETE(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "ID é obrigatório." }, { status: 400 });
  }

  const db = readDb();
  if (db.categories.length <= 1) {
    return NextResponse.json(
      { error: "Mantenha pelo menos uma categoria ativa." },
      { status: 400 }
    );
  }

  const remaining = db.categories.filter((c) => c.id !== id);
  const fallbackId = remaining[0].id;
  db.categories = remaining;
  db.articles = db.articles.map((a) =>
    a.categoryId === id ? { ...a, categoryId: fallbackId } : a
  );
  writeDb(db);

  return NextResponse.json({ ok: true });
}
