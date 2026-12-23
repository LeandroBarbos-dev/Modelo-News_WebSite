import { NextRequest, NextResponse } from "next/server";
import { COOKIE_NAME, createSessionToken, isAdminAuthenticated } from "@/lib/auth";
import { getPublicConfig, readDb, writeDb } from "@/lib/store";
import { SiteConfig } from "@/types/news";

export async function GET() {
  const db = readDb();
  return NextResponse.json(getPublicConfig(db.config));
}

export async function PATCH(request: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const body = (await request.json()) as Partial<SiteConfig>;
  const db = readDb();

  const maxFeatured =
    typeof body.maxFeaturedCount === "number" && Number.isFinite(body.maxFeaturedCount)
      ? Math.min(12, Math.max(1, Math.round(body.maxFeaturedCount)))
      : db.config.maxFeaturedCount;

  const updatedConfig: SiteConfig = {
    siteName: body.siteName?.trim() || db.config.siteName,
    tagline: body.tagline !== undefined ? body.tagline.trim() : db.config.tagline,
    logoText: body.logoText !== undefined ? body.logoText.trim() : db.config.logoText,
    logoImage: body.logoImage !== undefined ? body.logoImage.trim() : db.config.logoImage,
    accentColor: body.accentColor?.trim() || db.config.accentColor,
    headerStyle: body.headerStyle === "modern" ? "modern" : body.headerStyle === "classic" ? "classic" : db.config.headerStyle,
    homeLayout:
      body.homeLayout === "grid" || body.homeLayout === "magazine" || body.homeLayout === "editorial"
        ? body.homeLayout
        : db.config.homeLayout,
    showBreakingTicker:
      typeof body.showBreakingTicker === "boolean"
        ? body.showBreakingTicker
        : db.config.showBreakingTicker,
    showAdsSimulation:
      typeof body.showAdsSimulation === "boolean"
        ? body.showAdsSimulation
        : db.config.showAdsSimulation,
    moderationMode:
      body.moderationMode === "manual" || body.moderationMode === "open" || body.moderationMode === "auto"
        ? body.moderationMode
        : db.config.moderationMode,
    breakingText: body.breakingText !== undefined ? body.breakingText : db.config.breakingText,
    featuredSectionTitle:
      body.featuredSectionTitle?.trim() || db.config.featuredSectionTitle,
    latestSectionTitle:
      body.latestSectionTitle?.trim() || db.config.latestSectionTitle,
    maxFeaturedCount: maxFeatured,
    footerText: body.footerText !== undefined ? body.footerText : db.config.footerText,
    socialLinks: {
      ...db.config.socialLinks,
      ...(body.socialLinks ?? {}),
    },
    adminPassword:
      body.adminPassword && body.adminPassword.trim().length >= 4
        ? body.adminPassword.trim()
        : db.config.adminPassword,
  };

  db.config = updatedConfig;
  writeDb(db);

  const res = NextResponse.json(getPublicConfig(updatedConfig));
  if (body.adminPassword && body.adminPassword.trim().length >= 4) {
    res.cookies.set(COOKIE_NAME, createSessionToken(updatedConfig.adminPassword), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
  }
  return res;
}
