import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { toWibInput } from "@/lib/admin/datetime";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { articleCategories, articles } from "@/lib/db/schema";
import { toArticleHtml } from "@/lib/html";
import { ArticleForm } from "../ArticleForm";

export const metadata = { title: "Ubah artikel | Admin" };

export default async function EditArtikel({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [[a], cats] = await Promise.all([
    db.select().from(articles).where(eq(articles.id, id)),
    db.select({ id: articleCategories.id, name: articleCategories.name }).from(articleCategories).orderBy(asc(articleCategories.sortOrder)),
  ]);
  if (!a) notFound();
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Ubah artikel</h1>
        <div className="flex gap-4 text-sm">
          <Link href={`/admin/artikel/${a.id}/pratinjau`} className="underline">Pratinjau</Link>
          {a.status === "published" && <Link href={`/artikel/${a.slug}`} className="underline" target="_blank">Lihat di situs</Link>}
        </div>
      </div>
      <ArticleForm id={a.id} categories={cats} initial={{
        title: a.title, slug: a.slug, excerpt: a.excerpt ?? "", content: toArticleHtml(a.content), status: a.status, seoTitle: a.seoTitle ?? "", seoDescription: a.seoDescription ?? "",
         categoryId: a.categoryId ?? "", layout: a.layout, isFeatured: a.isFeatured, sortOrder: a.sortOrder, publishedAt: toWibInput(a.publishedAt), coverImageUrl: a.coverImageUrl, hasPdf: Boolean(a.pdfFile),
      }} />
    </>
  );
}
