import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { moderateComment } from "@/lib/moderation";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { readDb, writeDb } from "@/lib/store";
import { Comment, CommentStatus } from "@/types/news";

export async function GET(request: NextRequest) {
  const articleId = request.nextUrl.searchParams.get("articleId");
  const db = readDb();

  if (articleId) {
    const list = db.comments
      .filter((c) => c.articleId === articleId && c.status === "approved")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    return NextResponse.json(list);
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  return NextResponse.json(
    [...db.comments].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  );
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`comment:${ip}`, 8, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Muitos comentários em sequência. Aguarde alguns segundos." },
      { status: 429 }
    );
  }

  const body = (await request.json()) as {
    articleId?: string;
    authorName?: string;
    content?: string;
    website?: string; // honeypot
  };

  if (body.website) {
    return NextResponse.json({ error: "Requisição rejeitada." }, { status: 400 });
  }

  if (!body.articleId || !body.authorName?.trim() || !body.content?.trim()) {
    return NextResponse.json(
      { error: "Nome e comentário são obrigatórios." },
      { status: 400 }
    );
  }

  const db = readDb();
  const articleExists = db.articles.some((a) => a.id === body.articleId);
  if (!articleExists) {
    return NextResponse.json({ error: "Notícia não encontrada." }, { status: 404 });
  }

  const mod = moderateComment(
    body.authorName,
    body.content,
    db.config.moderationMode
  );

  if (mod.action === "reject") {
    return NextResponse.json(
      { error: mod.reason || "Comentário bloqueado pela moderação automática." },
      { status: 400 }
    );
  }

  const comment: Comment = {
    id: `cmt-${Date.now()}`,
    articleId: body.articleId,
    authorName: body.authorName.trim().slice(0, 80),
    content: body.content.trim().slice(0, 1000),
    status: mod.status,
    moderationReason: mod.reason,
    createdAt: new Date().toISOString(),
  };

  db.comments.unshift(comment);
  writeDb(db);

  return NextResponse.json(
    {
      comment,
      pendingReview: comment.status === "pending",
      message:
        comment.status === "pending"
          ? "Comentário enviado para revisão da moderação antes de aparecer."
          : "Comentário publicado!",
    },
    { status: 201 }
  );
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as { id?: string; status?: CommentStatus };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const db = readDb();
  const idx = db.comments.findIndex((c) => c.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Comentário não encontrado." }, { status: 404 });
  }

  db.comments[idx] = {
    ...db.comments[idx],
    status: body.status,
    moderationReason: body.status === "approved" ? undefined : db.comments[idx].moderationReason,
  };
  writeDb(db);
  return NextResponse.json(db.comments[idx]);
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
  db.comments = db.comments.filter((c) => c.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
