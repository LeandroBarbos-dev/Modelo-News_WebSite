import { ContactFormClient } from "@/components/ContactFormClient";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { getPublicConfig, readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default function ContactPage() {
  const db = readDb();
  const config = getPublicConfig(db.config);

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader config={config} categories={db.categories} />

      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10 space-y-6 focus:outline-none"
      >
        <div>
          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold text-stone-900 dark:text-stone-100">
            Contato, Pautas & Divulgação
          </h1>
          <p className="text-sm text-stone-600 dark:text-stone-400 mt-2">
            Envie uma sugestão de notícia, solicite espaço para divulgação/anúncios ou fale com a equipe do {config.siteName}.
          </p>
        </div>

        <ContactFormClient accentColor={config.accentColor} />
      </main>

      <SiteFooter config={config} categories={db.categories} />
    </div>
  );
}
