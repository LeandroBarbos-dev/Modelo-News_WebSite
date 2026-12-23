"use client";

import { useEffect } from "react";

export function ViewTracker({ articleId }: { articleId: string }) {
  useEffect(() => {
    try {
      const key = `viewed:${articleId}`;
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
      fetch(`/api/articles/${articleId}/view`, { method: "POST" }).catch(() => {});
    } catch {
      // ignore storage errors
    }
  }, [articleId]);

  return null;
}
