import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleView } from "@/components/article/ArticleView";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { articleCategories, articles } from "@/lib/db/schema";

export const metadata = { title: "Pratinjau artikel | Admin", robots: { index: false } };

export default async function Pratinjau({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [row] = await db.select({ a: articles, catSlug: articleCategories.slug, catName: articleCategories.name }).from(articles).leftJoin(articleCategories, eq(articleCategories.id, articles.categoryId)).where(eq(articles.id, id));
  if (!row) notFound();
  const a = row.a;
  const status = a.status === "published" ? (a.publishedAt && a.publishedAt > new Date() ? "Terjadwal" : "Terbit") : a.status === "draft" ? "Draf" : "Diarsipkan";
  return (
    <div className="-m-6 md:-m-10">
      <div role="status" className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-3 bg-forest px-6 py-3 text-sm text-ivory">
        <span>Pratinjau ({status}). Halaman ini hanya terlihat oleh admin.</span>
        <Link href={`/admin/artikel/${a.id}`} className="underline">Kembali mengedit</Link>
      </div>
      <div className="bg-ivory">
        <ArticleView preview related={[]} article={{
          slug: a.slug, title: a.title, excerpt: a.excerpt, content: a.content, publishedAt: a.publishedAt, seoTitle: a.seoTitle, seoDescription: a.seoDescription,
          coverImageUrl: a.coverImageUrl, hasPdf: Boolean(a.pdfFile), layout: a.layout, isFeatured: a.isFeatured, categorySlug: row.catSlug, categoryName: row.catName,
        }} />
      </div>
    </div>
  );
}
