import { CommentStatus, ModerationMode } from "@/types/news";

export interface ModerationResult {
  action: "approve" | "hold" | "reject";
  status: CommentStatus;
  reason?: string;
}

// Severe profanity / hate / scam terms blocked immediately
const SEVERE_PATTERNS: RegExp[] = [
  /\b(urubu do pix|pix premiado|ganhe dinheiro f[aá]cil|renda extra imediata|tigrinho|casa de apostas)\b/i,
  /\b(arrombado|filho da puta|fdp|desgra[çc]ado|viado|macaco|nazista)\b/i,
];

// Milder profanity / suspicious patterns held for owner review
const REVIEW_PATTERNS: RegExp[] = [
  /\b(merda|porra|caralho|bosta|idiota|imbecil|ot[aá]rio|burro|lixo|corrupto|vagabundo)\b/i,
  /(https?:\/\/|www\.|wa\.me|t\.me)/i,
  /\b\d{2}\s?9?\d{4}-?\d{4}\b/, // phone numbers
];

export function moderateComment(
  authorName: string,
  content: string,
  mode: ModerationMode = "auto"
): ModerationResult {
  const text = `${authorName} ${content}`.trim();

  if (content.trim().length < 3) {
    return {
      action: "reject",
      status: "pending",
      reason: "Comentário muito curto.",
    };
  }

  for (const rx of SEVERE_PATTERNS) {
    if (rx.test(text)) {
      return {
        action: "reject",
        status: "pending",
        reason: "Conteúdo identificado automaticamente como spam ou ofensa grave.",
      };
    }
  }

  // Repeated character spam (e.g., "kkkkkkkkkkkkkk" or "aaaaaaaaaa")
  if (/(.)\1{9,}/.test(content)) {
    return {
      action: "hold",
      status: "pending",
      reason: "Repetição excessiva de caracteres.",
    };
  }

  if (mode === "manual") {
    return {
      action: "hold",
      status: "pending",
      reason: "Modo de aprovação manual ativo.",
    };
  }

  if (mode === "open") {
    return { action: "approve", status: "approved" };
  }

  // Auto mode: check review triggers
  for (const rx of REVIEW_PATTERNS) {
    if (rx.test(text)) {
      return {
        action: "hold",
        status: "pending",
        reason: "Contém link, telefone ou termo sensível; aguardando revisão.",
      };
    }
  }

  // Excessive ALL CAPS (> 70% uppercase letters when length >= 15)
  const letters = content.replace(/[^a-zA-ZÀ-ÿ]/g, "");
  if (letters.length >= 15) {
    const upper = letters.replace(/[^A-ZÀ-Þ]/g, "").length;
    if (upper / letters.length > 0.7) {
      return {
        action: "hold",
        status: "pending",
        reason: "Excesso de letras maiúsculas.",
      };
    }
  }

  return { action: "approve", status: "approved" };
}
