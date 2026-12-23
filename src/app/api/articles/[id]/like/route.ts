import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { delta?: number };
  const delta = body.delta === -1 ? -1 : 1;

  const db = readDb();
  const idx = db.articles.findIndex((a) => a.id === id || a.slug === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Notícia não encontrada." }, { status: 404 });
  }

  const nextLikes = Math.max(0, (db.articles[idx].likes ?? 0) + delta);
  db.articles[idx] = { ...db.articles[idx], likes: nextLikes };
  writeDb(db);

  return NextResponse.json({ likes: nextLikes });
}
