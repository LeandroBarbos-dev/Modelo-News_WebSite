export type ArticleStatus = "published" | "draft";
export type ArticlePlacement = "hero" | "featured" | "standard";
export type HeaderStyle = "classic" | "modern";
export type HomeLayout = "editorial" | "grid" | "magazine";
export type ContactType = "pauta" | "divulgacao" | "contato";
export type ContactStatus = "novo" | "lido" | "respondido";
export type CommentStatus = "approved" | "pending";
export type ModerationMode = "auto" | "manual" | "open";

export interface Category {
  id: string;
  name: string;
  slug: string;
  color: string;
}

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  content: string;
  coverImage: string;
  coverCaption?: string;
  categoryId: string;
  authorName: string;
  authorRole?: string;
  status: ArticleStatus;
  placement: ArticlePlacement;
  breaking?: boolean;
  publishedAt: string;
  updatedAt: string;
  readingTimeMinutes: number;
  views: number;
  likes: number;
}

export interface Comment {
  id: string;
  articleId: string;
  authorName: string;
  content: string;
  status: CommentStatus;
  moderationReason?: string;
  createdAt: string;
}

export interface Subscriber {
  id: string;
  email: string;
  name?: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  type: ContactType;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactStatus;
  createdAt: string;
}

export interface SiteConfig {
  siteName: string;
  tagline: string;
  logoText: string;
  logoImage?: string;
  accentColor: string;
  headerStyle: HeaderStyle;
  homeLayout: HomeLayout;
  showBreakingTicker: boolean;
  showAdsSimulation: boolean;
  moderationMode: ModerationMode;
  breakingText: string;
  featuredSectionTitle: string;
  latestSectionTitle: string;
  maxFeaturedCount: number;
  footerText: string;
  socialLinks: {
    instagram?: string;
    twitter?: string;
    youtube?: string;
    email?: string;
  };
  adminPassword: string;
}

export interface NewsDatabase {
  config: SiteConfig;
  categories: Category[];
  articles: Article[];
  comments: Comment[];
  subscribers: Subscriber[];
  contacts: ContactSubmission[];
}
