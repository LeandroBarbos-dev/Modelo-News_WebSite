import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { readDb, writeDb } from "@/lib/store";
import { Subscriber } from "@/types/news";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }
  const db = readDb();
  return NextResponse.json(db.subscribers);
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`sub:${ip}`, 6, 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Muitas tentativas. Tente novamente em instantes." },
      { status: 429 }
    );
  }

  const body = (await request.json()) as { email?: string; name?: string };
  const email = body.email?.trim().toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Informe um e-mail válido." },
      { status: 400 }
    );
  }

  const db = readDb();
  if (db.subscribers.some((s) => s.email === email)) {
    return NextResponse.json({
      ok: true,
      alreadySubscribed: true,
      message: "Este e-mail já está inscrito para receber notificações!",
    });
  }

  const subscriber: Subscriber = {
    id: `sub-${Date.now()}`,
    email,
    name: body.name?.trim() || undefined,
    createdAt: new Date().toISOString(),
  };

  db.subscribers.unshift(subscriber);
  writeDb(db);

  return NextResponse.json(
    {
      ok: true,
      subscriber,
      message: "Inscrição confirmada! Você receberá nossas principais notícias.",
    },
    { status: 201 }
  );
}
