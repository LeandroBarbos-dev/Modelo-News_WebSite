import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { readDb, writeDb } from "@/lib/store";
import { ContactStatus, ContactSubmission, ContactType } from "@/types/news";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const db = readDb();
  return NextResponse.json(db.contacts);
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`contact:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Muitas mensagens enviadas. Aguarde um minuto." },
      { status: 429 }
    );
  }

  const body = (await request.json()) as {
    type?: ContactType;
    name?: string;
    email?: string;
    subject?: string;
    message?: string;
  };

  if (
    !body.name?.trim() ||
    !body.email?.trim() ||
    !body.subject?.trim() ||
    !body.message?.trim()
  ) {
    return NextResponse.json(
      { error: "Preencha nome, e-mail, assunto e mensagem." },
      { status: 400 }
    );
  }

  const db = readDb();
  const submission: ContactSubmission = {
    id: `cnt-${Date.now()}`,
    type: body.type || "contato",
    name: body.name.trim(),
    email: body.email.trim(),
    subject: body.subject.trim(),
    message: body.message.trim(),
    status: "novo",
    createdAt: new Date().toISOString(),
  };

  db.contacts.unshift(submission);
  writeDb(db);

  return NextResponse.json({ ok: true, submission }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as { id?: string; status?: ContactStatus };
  if (!body.id || !body.status) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const db = readDb();
  const idx = db.contacts.findIndex((c) => c.id === body.id);
  if (idx === -1) {
    return NextResponse.json({ error: "Mensagem não encontrada." }, { status: 404 });
  }

  db.contacts[idx] = { ...db.contacts[idx], status: body.status };
  writeDb(db);
  return NextResponse.json(db.contacts[idx]);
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
  db.contacts = db.contacts.filter((c) => c.id !== id);
  writeDb(db);
  return NextResponse.json({ ok: true });
}
