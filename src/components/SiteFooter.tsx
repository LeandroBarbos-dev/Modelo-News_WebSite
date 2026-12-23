import Link from "next/link";
import { Category, SiteConfig } from "@/types/news";

interface SiteFooterProps {
  config: Omit<SiteConfig, "adminPassword">;
  categories: Category[];
}

export function SiteFooter({ config, categories }: SiteFooterProps) {
  return (
    <footer className="mt-auto bg-stone-950 text-stone-300 border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-stone-800">
          <div>
            <Link
              href="/"
              className="font-serif-editorial text-2xl font-bold text-white tracking-tight"
            >
              {config.siteName}
            </Link>
            <p className="text-sm text-stone-400 mt-2 max-w-sm leading-relaxed">
              {config.tagline}
            </p>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-300 mb-3">
              Editorias
            </h2>
            <div className="grid grid-cols-2 gap-2 text-sm">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categoria/${cat.slug}`}
                  className="hover:text-white transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-stone-300 mb-3">
              Redação & Gestão
            </h2>
            <ul className="space-y-2 text-sm">
              {config.socialLinks.email && (
                <li>
                  <a
                    href={`mailto:${config.socialLinks.email}`}
                    className="hover:text-white transition-colors"
                  >
                    {config.socialLinks.email}
                  </a>
                </li>
              )}
              <li>
                <Link href="/salvos" className="hover:text-white transition-colors">
                  Notícias salvas
                </Link>
              </li>
              <li>
                <Link href="/contato" className="hover:text-white transition-colors">
                  Enviar pauta / Anunciar
                </Link>
              </li>
              <li>
                <Link href="/buscar" className="hover:text-white transition-colors">
                  Buscar no acervo
                </Link>
              </li>
              <li>
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 font-medium text-white hover:underline"
                >
                  Acessar Painel do Dono →
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-stone-400">
          <p>{config.footerText}</p>
          <div className="flex items-center gap-4">
            {config.socialLinks.instagram && (
              <a
                href={config.socialLinks.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-300"
              >
                Instagram
              </a>
            )}
            {config.socialLinks.twitter && (
              <a
                href={config.socialLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-300"
              >
                X / Twitter
              </a>
            )}
            {config.socialLinks.youtube && (
              <a
                href={config.socialLinks.youtube}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-stone-300"
              >
                YouTube
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
