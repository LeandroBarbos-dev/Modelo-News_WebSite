import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, createSessionToken, isAdminAuthenticated } from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";
import { readDb } from "@/lib/store";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limit = checkRateLimit(`login:${ip}`, 10, 5 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `Muitas tentativas. Aguarde ${limit.retryAfterSec}s.` },
      { status: 429 }
    );
  }

  const body = (await request.json()) as { password?: string };
  const db = readDb();

  if (!body.password || body.password !== db.config.adminPassword) {
    return NextResponse.json({ error: "Senha incorreta." }, { status: 401 });
  }

  const token = createSessionToken(db.config.adminPassword);
  const res = NextResponse.json({ authenticated: true });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.delete(COOKIE_NAME);
  return res;
}
