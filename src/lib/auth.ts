import crypto from "crypto";
import { cookies } from "next/headers";
import { readDb } from "@/lib/store";

const COOKIE_NAME = "news_admin_session";

function getSecret(): string {
  return process.env.AUTH_SECRET || "modelo-news-local-secret-key-v1";
}

function signToken(password: string): string {
  return crypto
    .createHmac("sha256", getSecret())
    .update(`news-portal:${password}`)
    .digest("hex");
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const db = readDb();
  const expected = signToken(db.config.adminPassword);
  const tokenBuf = Buffer.from(token);
  const expectedBuf = Buffer.from(expected);
  if (tokenBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(tokenBuf, expectedBuf);
}

export function createSessionToken(password: string): string {
  return signToken(password);
}

export { COOKIE_NAME };
