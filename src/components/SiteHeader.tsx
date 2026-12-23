import Link from "next/link";
import { Bookmark, Mail, Radio, Search, Settings } from "lucide-react";
import { AccessibilityMenu } from "@/components/AccessibilityMenu";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Category, SiteConfig } from "@/types/news";

interface SiteHeaderProps {
  config: Omit<SiteConfig, "adminPassword">;
  categories: Category[];
  activeCategory?: string;
  searchQuery?: string;
}

export function SiteHeader({
  config,
  categories,
  activeCategory,
  searchQuery,
}: SiteHeaderProps) {
  const today = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <header className="bg-white dark:bg-stone-950 border-b border-stone-200 dark:border-stone-800 transition-colors">
      {/* Breaking News Ticker */}
      {config.showBreakingTicker && config.breakingText && (
        <div
          className="text-white text-xs sm:text-sm py-2 px-4"
          style={{ backgroundColor: config.accentColor }}
        >
          <div className="max-w-7xl mx-auto flex items-center gap-2.5 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wider shrink-0 bg-black/20 px-2 py-0.5 rounded text-[11px]">
              <Radio className="w-3.5 h-3.5 animate-pulse" />
              Plantão
            </span>
            <p className="truncate font-medium">{config.breakingText}</p>
          </div>
        </div>
      )}

      {config.headerStyle === "classic" ? (
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Top utility bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-b border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-300">
            <span className="capitalize truncate max-w-[140px] sm:max-w-none">{today}</span>
            <div className="flex items-center gap-2 sm:gap-3">
              <form action="/buscar" method="GET" className="relative hidden sm:block">
                <input
                  type="search"
                  name="q"
                  defaultValue={searchQuery}
                  aria-label="Buscar notícias"
                  placeholder="Buscar notícias..."
                  className="pl-8 pr-3 py-1.5 rounded-full border border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-900 dark:text-stone-100 text-xs focus:outline-none w-40 transition-all focus:w-52"
                />
                <Search className="w-4 h-4 text-stone-500 dark:text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
              </form>
              <Link
                href="/buscar"
                aria-label="Buscar notícias"
                title="Buscar"
                className="sm:hidden p-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/salvos"
                aria-label="Notícias salvas"
                title="Salvos"
                className="inline-flex items-center gap-1 p-1.5 sm:px-2 font-medium text-stone-700 dark:text-stone-200 hover:text-stone-950 dark:hover:text-white rounded-lg"
              >
                <Bookmark className="w-4 h-4" aria-hidden="true" />
                <span className="hidden md:inline">Salvos</span>
              </Link>
              <Link
                href="/contato"
                aria-label="Contato e envio de pautas"
                title="Contato"
                className="inline-flex items-center gap-1 p-1.5 sm:px-2 font-medium text-stone-700 dark:text-stone-200 hover:text-stone-950 dark:hover:text-white rounded-lg"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
                <span className="hidden md:inline">Contato</span>
              </Link>
              <AccessibilityMenu />
              <ThemeToggle />
              <Link
                href="/admin"
                aria-label="Acessar Painel do Dono"
                title="Painel do Dono"
                className="inline-flex items-center gap-1.5 p-1.5 sm:px-2 font-semibold text-stone-800 dark:text-stone-100 hover:text-stone-950 dark:hover:text-white transition-colors rounded-lg"
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Painel do Dono</span>
              </Link>
            </div>
          </div>

          {/* Masthead */}
          <div className="py-6 text-center">
            <Link href="/" className="inline-flex flex-col items-center group">
              {config.logoImage ? (
                <img
                  src={config.logoImage}
                  alt={config.siteName}
                  className="h-12 object-contain mb-2"
                />
              ) : (
                <span className="font-serif-editorial text-3xl sm:text-5xl font-bold tracking-tight text-stone-900 dark:text-stone-50 group-hover:opacity-90 transition-opacity break-words max-w-full">
                  {config.logoText || config.siteName}
                </span>
              )}
              <span className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-1.5 max-w-xl">
                {config.tagline}
              </span>
            </Link>
          </div>

          {/* Category Navigation */}
          <nav
            aria-label="Categorias"
            className="flex items-center justify-start sm:justify-center gap-1 sm:gap-2 py-2.5 border-t border-stone-200 dark:border-stone-800 overflow-x-auto"
          >
            <Link
              href="/"
              aria-current={!activeCategory ? "page" : undefined}
              className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md whitespace-nowrap transition-colors ${
                !activeCategory
                  ? "text-white"
                  : "text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              }`}
              style={!activeCategory ? { backgroundColor: config.accentColor } : undefined}
            >
              Início
            </Link>
            {categories.map((cat) => {
              const isActive = activeCategory === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/categoria/${cat.slug}`}
                  aria-current={isActive ? "page" : undefined}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md whitespace-nowrap transition-colors ${
                    isActive
                      ? "text-white"
                      : "text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
                  }`}
                  style={isActive ? { backgroundColor: config.accentColor } : undefined}
                >
                  {cat.name}
                </Link>
              );
            })}
          </nav>
        </div>
      ) : (
        /* Modern compact header */
        <div className="max-w-7xl mx-auto px-3 sm:px-6">
          <div className="flex items-center justify-between min-h-14 sm:h-16 py-2 sm:py-0 gap-2 sm:gap-4">
            <Link href="/" className="flex items-center gap-2 min-w-0">
              {config.logoImage ? (
                <img
                  src={config.logoImage}
                  alt={config.siteName}
                  className="h-8 sm:h-9 object-contain"
                />
              ) : (
                <span className="font-serif-editorial text-lg sm:text-2xl font-bold tracking-tight truncate text-stone-900 dark:text-stone-50">
                  {config.logoText || config.siteName}
                </span>
              )}
            </Link>

            <nav
              aria-label="Categorias"
              className="hidden md:flex items-center gap-1 overflow-x-auto"
            >
              <Link
                href="/"
                className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap transition-colors ${
                  !activeCategory
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                }`}
              >
                Início
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categoria/${cat.slug}`}
                  className={`px-3 py-1.5 text-sm font-medium rounded-md whitespace-nowrap transition-colors ${
                    activeCategory === cat.slug
                      ? "text-white"
                      : "text-stone-600 hover:text-stone-900 hover:bg-stone-100"
                  }`}
                  style={
                    activeCategory === cat.slug
                      ? { backgroundColor: config.accentColor }
                      : undefined
                  }
                >
                  {cat.name}
                </Link>
              ))}
            </nav>

            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
              <form action="/buscar" method="GET" className="relative hidden sm:block">
                <input
                  type="search"
                  name="q"
                  defaultValue={searchQuery}
                  placeholder="Buscar..."
                  className="pl-8 pr-3 py-1.5 rounded-lg border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 text-stone-800 dark:text-stone-100 text-xs focus:outline-none focus:border-stone-400 w-32 focus:w-44 transition-all"
                />
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              </form>
              <Link
                href="/buscar"
                aria-label="Buscar notícias"
                title="Buscar"
                className="sm:hidden p-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/salvos"
                aria-label="Notícias salvas"
                title="Salvos"
                className="p-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <Bookmark className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contato"
                aria-label="Contato e envio de pautas"
                title="Contato e Divulgação"
                className="p-2 rounded-lg text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800"
              >
                <Mail className="w-4 h-4" aria-hidden="true" />
              </Link>
              <AccessibilityMenu />
              <ThemeToggle />
              <Link
                href="/admin"
                aria-label="Acessar Painel do Dono"
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-opacity hover:opacity-90"
                style={{ backgroundColor: config.accentColor }}
              >
                <Settings className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Painel</span>
              </Link>
            </div>
          </div>

          {/* Mobile categories row */}
          <nav className="flex md:hidden items-center gap-1.5 py-2 border-t border-stone-100 overflow-x-auto">
            <Link
              href="/"
              className={`px-2.5 py-1 text-xs font-semibold rounded whitespace-nowrap ${
                !activeCategory ? "bg-stone-900 text-white" : "text-stone-600"
              }`}
            >
              Início
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/categoria/${cat.slug}`}
                className={`px-2.5 py-1 text-xs font-semibold rounded whitespace-nowrap ${
                  activeCategory === cat.slug ? "text-white" : "text-stone-600"
                }`}
                style={
                  activeCategory === cat.slug
                    ? { backgroundColor: config.accentColor }
                    : undefined
                }
              >
                {cat.name}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
