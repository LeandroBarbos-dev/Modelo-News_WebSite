import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/store";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const db = readDb();
  const idx = db.articles.findIndex((a) => a.id === id || a.slug === id);
  if (idx === -1 || db.articles[idx].status !== "published") {
    return NextResponse.json({ error: "Notícia não encontrada." }, { status: 404 });
  }

  db.articles[idx] = { ...db.articles[idx], views: db.articles[idx].views + 1 };
  writeDb(db);

  return NextResponse.json({ views: db.articles[idx].views });
}
