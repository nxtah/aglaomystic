import { asc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { articleCategories } from "@/lib/db/schema";
import { ArticleForm } from "../ArticleForm";

export const metadata = { title: "Artikel baru | Admin" };

export default async function BaruArtikel() {
  await requireAdmin();
  const cats = await db.select({ id: articleCategories.id, name: articleCategories.name }).from(articleCategories).orderBy(asc(articleCategories.sortOrder));
  return (
    <>
      <h1 className="mb-6 text-4xl">Artikel baru</h1>
      <ArticleForm id={null} categories={cats} initial={{ title: "", slug: "", excerpt: "", content: "", status: "draft", seoTitle: "", seoDescription: "", categoryId: "", layout: "standard", isFeatured: false, sortOrder: 0, publishedAt: "", coverImageUrl: null }} />
    </>
  );
}
