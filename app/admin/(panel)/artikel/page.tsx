import { asc, desc, eq } from "drizzle-orm";
import Link from "next/link";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { articleCategories, articles } from "@/lib/db/schema";
import { deleteArticle } from "./actions";

export const metadata = { title: "Artikel | Admin" };

export default async function ArtikelAdmin() {
  await requireAdmin();
  const rows = await db.select({ id: articles.id, title: articles.title, status: articles.status, isFeatured: articles.isFeatured, sortOrder: articles.sortOrder, publishedAt: articles.publishedAt, category: articleCategories.name })
    .from(articles).leftJoin(articleCategories, eq(articleCategories.id, articles.categoryId)).orderBy(desc(articles.isFeatured), asc(articles.sortOrder), desc(articles.updatedAt)).limit(200);
  const now = new Date();
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-4xl">Artikel</h1>
        <div className="flex gap-3"><Button href="/admin/artikel/kategori" variant="secondary">Kategori</Button><Button href="/admin/artikel/baru">Tulis artikel</Button></div>
      </div>
      <div className="mt-6">
        {rows.length === 0 ? <EmptyState title="Belum ada artikel" description="Tulis artikel edukasi pertama." /> : (
          <div className="overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted"><tr><th className="p-3">Urutan</th><th className="p-3">Judul</th><th className="p-3">Kategori</th><th className="p-3">Publikasi</th><th className="p-3">Status</th><th className="p-3" /></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="p-3 tabular-nums">{r.sortOrder}</td>
                    <td className="p-3"><Link href={`/admin/artikel/${r.id}`} className="font-medium underline">{r.title}</Link>{r.isFeatured && <> <Badge>Unggulan</Badge></>}</td>
                    <td className="p-3">{r.category ?? "–"}</td>
                    <td className="whitespace-nowrap p-3">{r.publishedAt ? r.publishedAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" }) : "–"}</td>
                    <td className="p-3">{r.status === "published" && r.publishedAt && r.publishedAt > now ? <Badge tone="muted">Terjadwal</Badge> : <StatusBadge status={r.status} />}</td>
                    <td className="p-3 text-right"><form action={deleteArticle.bind(null, r.id)}><DeleteButton title={`Hapus "${r.title}"?`} description="Artikel dan cover-nya dihapus permanen." /></form></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
