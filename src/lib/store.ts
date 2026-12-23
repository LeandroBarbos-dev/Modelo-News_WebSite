import fs from "fs";
import path from "path";
import { Article, Category, NewsDatabase, SiteConfig } from "@/types/news";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "db.json");

const DEFAULT_DB: NewsDatabase = {
  config: {
    siteName: "O Observador",
    tagline: "Jornalismo independente, análise profunda e fatos em tempo real",
    logoText: "O OBSERVADOR",
    logoImage: "",
    accentColor: "#b91c1c",
    headerStyle: "classic",
    homeLayout: "editorial",
    showBreakingTicker: true,
    showAdsSimulation: true,
    moderationMode: "auto",
    breakingText: "AO VIVO: Novas diretrizes econômicas entram em vigor nesta semana",
    featuredSectionTitle: "Destaques da Redação",
    latestSectionTitle: "Últimas Notícias",
    maxFeaturedCount: 4,
    footerText:
      "© 2026 O Observador. Modelo de portal jornalístico personalizável — edite tudo no Painel do Dono.",
    socialLinks: {
      instagram: "https://instagram.com",
      twitter: "https://x.com",
      youtube: "https://youtube.com",
      email: "redacao@oobservador.com.br",
    },
    adminPassword: "admin",
  },
  categories: [
    { id: "cat-politica", name: "Política", slug: "politica", color: "#b91c1c" },
    { id: "cat-economia", name: "Economia", slug: "economia", color: "#047857" },
    { id: "cat-tecnologia", name: "Tecnologia", slug: "tecnologia", color: "#1d4ed8" },
    { id: "cat-cultura", name: "Cultura", slug: "cultura", color: "#7c3aed" },
    { id: "cat-mundo", name: "Mundo", slug: "mundo", color: "#b45309" },
  ],
  articles: [
    {
      id: "art-1",
      title: "Transformação digital no jornalismo local redefine a relação com leitores",
      subtitle:
        "Redações independentes apostam em curadoria editorial, design limpo e formatos multimídia para conquistar assinantes fiéis.",
      slug: "transformacao-digital-jornalismo-local",
      content: `Nos últimos anos, veículos de comunicação independentes vêm provando que credibilidade e proximidade com a audiência valem mais do que volume de cliques. Com redações enxutas e foco em reportagens aprofundadas, novos portais têm conquistado leitores dispostos a acompanhar coberturas locais e especializadas.\n\n## O valor da curadoria editorial\n\nEm meio ao excesso de informações nas redes sociais, o papel do editor ganhou novo protagonismo. Selecionar o que realmente importa na capa, contextualizar os fatos e oferecer uma experiência de leitura sem distrações tornaram-se diferenciais competitivos.\n\n![Exemplo de fotografia inserida no meio da reportagem com legenda automática](/images/cover-4.svg)\n\n> "Quando o leitor abre a página inicial e entende imediatamente o que é urgente, o que é análise e o que é serviço, a confiança no veículo cresce."\n\n## Personalização e autonomia\n\nFerramentas modernas permitem que o próprio dono do portal ajuste a identidade visual, reorganize os destaques da capa e publique matérias com agilidade — combinando texto, fotografia e tipografia editorial de alta legibilidade.`,
      coverImage: "/images/cover-1.svg",
      coverCaption: "Redação moderna combina apuração presencial e publicação ágil.",
      categoryId: "cat-tecnologia",
      authorName: "Marina Costa",
      authorRole: "Editora-chefe",
      status: "published",
      placement: "hero",
      breaking: true,
      publishedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      readingTimeMinutes: 4,
      views: 1284,
      likes: 42,
    },
    {
      id: "art-2",
      title: "Mercado projeta estabilidade na inflação e aumento nos investimentos em infraestrutura",
      subtitle:
        "Relatório trimestral aponta retomada gradual do crédito para pequenas e médias empresas em todo o país.",
      slug: "mercado-projeta-estabilidade-inflacao-infraestrutura",
      content: `Economistas consultados pelo boletim semanal revisaram para baixo a expectativa de alta de preços para o próximo semestre, abrindo espaço para novos aportes no setor produtivo.\n\n## Impacto no setor de serviços\n\nCom custos de financiamento mais previsíveis, empresas de tecnologia, logística e energia renovável lideram as intenções de contratação para os próximos meses.\n\n- Expansão de linhas de crédito regional\n- Novos leilões de rodovias e saneamento\n- Digitalização de processos tributários`,
      coverImage: "/images/cover-2.svg",
      coverCaption: "Indicadores econômicos mostram recuperação consistente no trimestre.",
      categoryId: "cat-economia",
      authorName: "Rafael Mendes",
      authorRole: "Colunista de Economia",
      status: "published",
      placement: "featured",
      publishedAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
      readingTimeMinutes: 3,
      views: 842,
      likes: 27,
    },
    {
      id: "art-3",
      title: "Congresso avança na pauta de modernização administrativa e transparência pública",
      subtitle:
        "Comissão especial aprova texto-base que padroniza portais de dados abertos em estados e municípios.",
      slug: "congresso-avanca-modernizacao-transparencia-publica",
      content: `A proposta aprovada nesta terça-feira estabelece prazos claros para que órgãos públicos disponibilizem contratos, licitações e execuções orçamentárias em formato legível por máquina.\n\n## Próximos passos da votação\n\nO texto segue agora para análise em plenário, onde parlamentares da base e da oposição negociam emendas para garantir apoio técnico às cidades menores.`,
      coverImage: "/images/cover-3.svg",
      coverCaption: "Sessão deliberativa discutiu metas de transparência para 2027.",
      categoryId: "cat-politica",
      authorName: "Helena Duarte",
      authorRole: "Repórter de Política",
      status: "published",
      placement: "featured",
      publishedAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 240).toISOString(),
      readingTimeMinutes: 3,
      views: 690,
      likes: 19,
    },
    {
      id: "art-4",
      title: "Bienal de Arquitetura reúne projetos sustentáveis e revitalização de centros urbanos",
      subtitle:
        "Mostra gratuita apresenta soluções de habitação social, mobilidade ativa e uso de madeira engenheirada.",
      slug: "bienal-arquitetura-projetos-sustentaveis",
      content: `Com mais de 60 expositores nacionais e internacionais, a edição deste ano coloca o bem-estar urbano no centro do debate.\n\n## Espaços públicos vivos\n\nArquitetos premiados destacaram como a conversão de áreas subutilizadas em parques lineares e corredores culturais transforma a segurança e a economia local.`,
      coverImage: "/images/cover-4.svg",
      coverCaption: "Pavilhão central recebe instalações interativas até o fim do mês.",
      categoryId: "cat-cultura",
      authorName: "Lucas Ferreira",
      authorRole: "Crítico Cultural",
      status: "published",
      placement: "featured",
      publishedAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 360).toISOString(),
      readingTimeMinutes: 2,
      views: 515,
      likes: 15,
    },
    {
      id: "art-5",
      title: "Cúpula internacional firma acordo para acelerar transição energética até 2035",
      subtitle:
        "Países signatários se comprometem com metas mensuráveis de armazenamento em baterias e redes inteligentes.",
      slug: "cupula-internacional-acordo-transicao-energetica",
      content: `Representantes de 42 países assinaram nesta manhã um memorando conjunto que prevê compartilhamento de tecnologia para modernização das redes elétricas.\n\nO foco do acordo é reduzir perdas na transmissão e ampliar a participação de fontes solares e eólicas sem comprometer a estabilidade do fornecimento.`,
      coverImage: "/images/cover-5.svg",
      coverCaption: "Delegações se reuniram para definir metas conjuntas de energia limpa.",
      categoryId: "cat-mundo",
      authorName: "Camila Nogueira",
      authorRole: "Correspondente Internacional",
      status: "published",
      placement: "standard",
      publishedAt: new Date(Date.now() - 1000 * 60 * 480).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 480).toISOString(),
      readingTimeMinutes: 3,
      views: 403,
      likes: 11,
    },
  ],
  comments: [
    {
      id: "cmt-1",
      articleId: "art-1",
      authorName: "Carlos Eduardo",
      content: "Excelente análise sobre o papel do jornalismo independente hoje.",
      status: "approved",
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    {
      id: "cmt-2",
      articleId: "art-1",
      authorName: "Ana Paula Lima",
      content: "O visual limpo facilita muito a leitura no celular. Parabéns pela iniciativa!",
      status: "approved",
      createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    },
    {
      id: "cmt-3",
      articleId: "art-2",
      authorName: "João Vítor",
      content: "Tomara que o crédito para pequenas empresas chegue rápido na ponta.",
      status: "approved",
      createdAt: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    },
    {
      id: "cmt-4",
      articleId: "art-3",
      authorName: "Fernanda Rocha",
      content: "Transparência pública em formato aberto é fundamental para fiscalizar gastos.",
      status: "approved",
      createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    },
  ],
  subscribers: [
    {
      id: "sub-1",
      email: "mariana.silva@exemplo.com",
      name: "Mariana Silva",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: "sub-2",
      email: "pedro.almeida@exemplo.com",
      name: "Pedro Almeida",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString(),
    },
    {
      id: "sub-3",
      email: "contato@agenciacentral.com.br",
      name: "Agência Central",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString(),
    },
    {
      id: "sub-4",
      email: "lucas.oliveira@exemplo.com",
      createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
  ],
  contacts: [
    {
      id: "cnt-1",
      type: "divulgacao",
      name: "Roberto Martins",
      email: "roberto@lojamodelo.com.br",
      subject: "Orçamento de banner mensal na capa",
      message: "Olá! Temos interesse em anunciar nossa loja na barra lateral e no topo do portal. Poderiam enviar a tabela de valores?",
      status: "novo",
      createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    },
    {
      id: "cnt-2",
      type: "pauta",
      name: "Juliana Ferreira",
      email: "juliana.f@exemplo.com",
      subject: "Sugestão de pauta: Feira de Tecnologia Regional",
      message: "Gostaria de sugerir a cobertura da feira gratuita de tecnologia e empreendedorismo que acontece neste sábado no centro de convenções.",
      status: "lido",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    },
    {
      id: "cnt-3",
      type: "contato",
      name: "Marcos Antônio",
      email: "marcos.ant@exemplo.com",
      subject: "Parceria editorial",
      message: "Parabéns pelo portal! Gostaria de conversar sobre envio de colunas semanais de tecnologia.",
      status: "respondido",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 20).toISOString(),
    },
  ],
};

function ensureDb(): NewsDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2), "utf-8");
    return DEFAULT_DB;
  }
  const raw = fs.readFileSync(DB_PATH, "utf-8").replace(/^\uFEFF/, "");
  const parsed = JSON.parse(raw) as Partial<NewsDatabase>;
  // Backward-compatible defaults for existing db.json files
  return {
    config: {
      ...DEFAULT_DB.config,
      ...(parsed.config ?? {}),
      showAdsSimulation: parsed.config?.showAdsSimulation ?? true,
      moderationMode: parsed.config?.moderationMode ?? "auto",
    },
    categories: parsed.categories ?? DEFAULT_DB.categories,
    articles: (parsed.articles ?? DEFAULT_DB.articles).map((a) => ({
      ...a,
      likes: a.likes ?? 0,
    })),
    comments: (parsed.comments ?? []).map((c) => ({
      ...c,
      status: c.status ?? "approved",
    })),
    subscribers: parsed.subscribers ?? [],
    contacts: parsed.contacts ?? [],
  };
}

export function readDb(): NewsDatabase {
  return ensureDb();
}

export function writeDb(db: NewsDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2), "utf-8");
  fs.renameSync(tmpPath, DB_PATH);
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function ensureUniqueSlug(
  articles: Article[],
  rawTitleOrSlug: string,
  excludeId?: string
): string {
  const base = slugify(rawTitleOrSlug) || `noticia-${Date.now()}`;
  const conflict = articles.some((a) => a.id !== excludeId && a.slug === base);
  if (!conflict) return base;
  return `${base}-${Date.now().toString().slice(-4)}`;
}

export function isArticleLive(article: Article): boolean {
  if (article.status !== "published") return false;
  return new Date(article.publishedAt).getTime() <= Date.now();
}

export function estimateReadingTime(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function getPublicConfig(config: SiteConfig): Omit<SiteConfig, "adminPassword"> {
  const { adminPassword: _, ...publicConfig } = config;
  return publicConfig;
}

export function getArticlesWithCategories(db: NewsDatabase): {
  articles: (Article & { category?: Category })[];
} {
  const catMap = new Map(db.categories.map((c) => [c.id, c]));
  return {
    articles: db.articles.map((a) => ({
      ...a,
      category: catMap.get(a.categoryId),
    })),
  };
}
