import { AdminShell } from "@/components/admin/AdminShell";
import { isAdminAuthenticated } from "@/lib/auth";
import { getPublicConfig, readDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const db = readDb();
  const articles = authenticated
    ? [...db.articles].sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      )
    : [];

  return (
    <AdminShell
      initialAuthenticated={authenticated}
      initialConfig={getPublicConfig(db.config)}
      initialCategories={db.categories}
      initialArticles={articles}
      initialComments={authenticated ? db.comments : []}
      initialSubscribers={authenticated ? db.subscribers : []}
      initialContacts={authenticated ? db.contacts : []}
    />
  );
}
