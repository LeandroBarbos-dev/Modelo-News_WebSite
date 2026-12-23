import type { Metadata, Viewport } from "next";
import { Inter, Newsreader } from "next/font/google";
import { ScrollToTop } from "@/components/ScrollToTop";
import { readDb } from "@/lib/store";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const newsreader = Newsreader({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const { config } = readDb();
  return {
    title: `${config.siteName} — ${config.tagline}`,
    description: config.tagline,
  };
}

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var mode = localStorage.getItem('news-theme') || 'system';
    var isDark = mode === 'dark' || (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');

    var a11y = JSON.parse(localStorage.getItem('news-a11y') || '{}');
    if (a11y.fontScale === 'lg') document.documentElement.classList.add('a11y-font-lg');
    if (a11y.fontScale === 'xl') document.documentElement.classList.add('a11y-font-xl');
    if (a11y.highContrast) document.documentElement.classList.add('a11y-contrast');
    if (a11y.readableSpacing) document.documentElement.classList.add('a11y-spacing');
    if (a11y.reduceMotion) document.documentElement.classList.add('a11y-reduce-motion');
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { config } = readDb();
  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} ${newsreader.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        className="min-h-screen flex flex-col antialiased overflow-x-hidden transition-colors duration-200"
        style={{ "--accent": config.accentColor } as React.CSSProperties}
      >
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-stone-900 focus:text-white focus:text-sm focus:font-bold focus:shadow-lg"
        >
          Pular para o conteúdo principal
        </a>
        {children}
        <ScrollToTop />
      </body>
    </html>
  );
}
